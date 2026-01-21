import { v4 as uuidv4 } from 'uuid';
import db from './database';
import { 
  Booking, 
  BookingEvent, 
  BookingStatus, 
  EventType, 
  BookingWithDetails,
  UserRole 
} from './types';
import { canTransition } from './stateMachine';

export class BookingService {
  // Create a new booking
  createBooking(
    customerId: string,
    serviceId: string,
    scheduledTime: string,
    address: string,
    notes?: string
  ): Booking {
    const bookingId = uuidv4();
    const now = new Date().toISOString();

    const stmt = db.prepare(`
      INSERT INTO bookings (id, customer_id, service_id, status, scheduled_time, address, notes, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      bookingId,
      customerId,
      serviceId,
      BookingStatus.PENDING,
      scheduledTime,
      address,
      notes || null,
      now,
      now
    );

    this.logEvent(bookingId, EventType.BOOKING_CREATED, customerId, null, BookingStatus.PENDING);

    return this.getBookingById(bookingId)!;
  }

  // Assign a provider to a booking
  assignProvider(bookingId: string, providerId: string, actorId: string): Booking {
    const booking = this.getBookingById(bookingId);
    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.status !== BookingStatus.PENDING && 
        booking.status !== BookingStatus.PROVIDER_REJECTED && 
        booking.status !== BookingStatus.PROVIDER_NO_SHOW) {
      throw new Error(`Cannot assign provider to booking with status: ${booking.status}`);
    }

    const stmt = db.prepare(`
      UPDATE bookings 
      SET provider_id = ?, status = ?, updated_at = ?
      WHERE id = ?
    `);

    stmt.run(providerId, BookingStatus.ASSIGNED, new Date().toISOString(), bookingId);

    this.logEvent(
      bookingId,
      EventType.PROVIDER_ASSIGNED,
      actorId,
      booking.status,
      BookingStatus.ASSIGNED,
      JSON.stringify({ provider_id: providerId })
    );

    return this.getBookingById(bookingId)!;
  }

  // Provider accepts a booking
  acceptBooking(bookingId: string, providerId: string): Booking {
    const booking = this.getBookingById(bookingId);
    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.provider_id !== providerId) {
      throw new Error('Provider not assigned to this booking');
    }

    if (booking.status !== BookingStatus.ASSIGNED) {
      throw new Error(`Cannot accept booking with status: ${booking.status}`);
    }

    this.logEvent(
      bookingId,
      EventType.PROVIDER_ACCEPTED,
      providerId,
      booking.status,
      booking.status
    );

    return booking;
  }

  // Provider rejects a booking
  rejectBooking(bookingId: string, providerId: string, reason?: string): Booking {
    const booking = this.getBookingById(bookingId);
    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.provider_id !== providerId) {
      throw new Error('Provider not assigned to this booking');
    }

    return this.updateBookingStatus(
      bookingId,
      BookingStatus.PROVIDER_REJECTED,
      providerId,
      false,
      { reason }
    );
  }

  // Mark provider as no-show
  markNoShow(bookingId: string, actorId: string): Booking {
    return this.updateBookingStatus(
      bookingId,
      BookingStatus.PROVIDER_NO_SHOW,
      actorId,
      false
    );
  }

  // Update booking status
  updateBookingStatus(
    bookingId: string,
    newStatus: BookingStatus,
    actorId: string,
    isAdmin: boolean,
    metadata?: any
  ): Booking {
    const booking = this.getBookingById(bookingId);
    if (!booking) {
      throw new Error('Booking not found');
    }

    if (!canTransition(booking.status, newStatus, isAdmin)) {
      throw new Error(`Invalid transition from ${booking.status} to ${newStatus}`);
    }

    const stmt = db.prepare(`
      UPDATE bookings 
      SET status = ?, updated_at = ?, provider_id = ?
      WHERE id = ?
    `);

    // Clear provider on rejection or no-show
    const providerId = 
      (newStatus === BookingStatus.PROVIDER_REJECTED || 
       newStatus === BookingStatus.PROVIDER_NO_SHOW) 
        ? null 
        : booking.provider_id;

    stmt.run(newStatus, new Date().toISOString(), providerId, bookingId);

    const eventType = this.getEventTypeForStatusChange(booking.status, newStatus);
    this.logEvent(
      bookingId,
      eventType,
      actorId,
      booking.status,
      newStatus,
      metadata ? JSON.stringify(metadata) : null
    );

    // Retry logic for failed bookings
    if (newStatus === BookingStatus.PROVIDER_REJECTED || 
        newStatus === BookingStatus.PROVIDER_NO_SHOW) {
      this.incrementRetryCount(bookingId);
    }

    return this.getBookingById(bookingId)!;
  }

  // Cancel booking
  cancelBooking(bookingId: string, actorId: string, reason?: string): Booking {
    return this.updateBookingStatus(
      bookingId,
      BookingStatus.CANCELLED,
      actorId,
      false,
      { reason }
    );
  }

  // Get booking by ID
  getBookingById(bookingId: string): Booking | null {
    const stmt = db.prepare('SELECT * FROM bookings WHERE id = ?');
    return stmt.get(bookingId) as Booking | null;
  }

  // Get booking with full details
  getBookingWithDetails(bookingId: string): BookingWithDetails | null {
    const stmt = db.prepare(`
      SELECT 
        b.*,
        c.name as customer_name,
        p.name as provider_name,
        s.name as service_name,
        s.price as service_price
      FROM bookings b
      JOIN users c ON b.customer_id = c.id
      LEFT JOIN users p ON b.provider_id = p.id
      JOIN services s ON b.service_id = s.id
      WHERE b.id = ?
    `);
    return stmt.get(bookingId) as BookingWithDetails | null;
  }

  // Get all bookings with details
  getAllBookingsWithDetails(): BookingWithDetails[] {
    const stmt = db.prepare(`
      SELECT 
        b.*,
        c.name as customer_name,
        p.name as provider_name,
        s.name as service_name,
        s.price as service_price
      FROM bookings b
      JOIN users c ON b.customer_id = c.id
      LEFT JOIN users p ON b.provider_id = p.id
      JOIN services s ON b.service_id = s.id
      ORDER BY b.created_at DESC
    `);
    return stmt.all() as BookingWithDetails[];
  }

  // Get bookings for a customer
  getCustomerBookings(customerId: string): BookingWithDetails[] {
    const stmt = db.prepare(`
      SELECT 
        b.*,
        c.name as customer_name,
        p.name as provider_name,
        s.name as service_name,
        s.price as service_price
      FROM bookings b
      JOIN users c ON b.customer_id = c.id
      LEFT JOIN users p ON b.provider_id = p.id
      JOIN services s ON b.service_id = s.id
      WHERE b.customer_id = ?
      ORDER BY b.created_at DESC
    `);
    return stmt.all(customerId) as BookingWithDetails[];
  }

  // Get bookings for a provider
  getProviderBookings(providerId: string): BookingWithDetails[] {
    const stmt = db.prepare(`
      SELECT 
        b.*,
        c.name as customer_name,
        p.name as provider_name,
        s.name as service_name,
        s.price as service_price
      FROM bookings b
      JOIN users c ON b.customer_id = c.id
      LEFT JOIN users p ON b.provider_id = p.id
      JOIN services s ON b.service_id = s.id
      WHERE b.provider_id = ? OR (b.status = ? AND b.provider_id IS NULL)
      ORDER BY b.created_at DESC
    `);
    return stmt.all(providerId, BookingStatus.PENDING) as BookingWithDetails[];
  }

  // Get booking events (audit log)
  getBookingEvents(bookingId: string): BookingEvent[] {
    const stmt = db.prepare(`
      SELECT * FROM booking_events WHERE booking_id = ? ORDER BY created_at DESC
    `);
    return stmt.all(bookingId) as BookingEvent[];
  }

  // Log an event
  private logEvent(
    bookingId: string,
    eventType: EventType,
    actorId: string | null,
    fromStatus: BookingStatus | null,
    toStatus: BookingStatus | null,
    metadata?: string | null
  ): void {
    const stmt = db.prepare(`
      INSERT INTO booking_events (id, booking_id, event_type, actor_id, from_status, to_status, metadata, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      uuidv4(),
      bookingId,
      eventType,
      actorId,
      fromStatus,
      toStatus,
      metadata,
      new Date().toISOString()
    );
  }

  // Increment retry count
  private incrementRetryCount(bookingId: string): void {
    const stmt = db.prepare(`
      UPDATE bookings SET retry_count = retry_count + 1 WHERE id = ?
    `);
    stmt.run(bookingId);

    this.logEvent(bookingId, EventType.RETRY_ATTEMPTED, null, null, null);
  }

  // Get event type for status change
  private getEventTypeForStatusChange(from: BookingStatus, to: BookingStatus): EventType {
    if (to === BookingStatus.CANCELLED) {
      return EventType.BOOKING_CANCELLED;
    }
    if (to === BookingStatus.PROVIDER_REJECTED) {
      return EventType.PROVIDER_REJECTED;
    }
    if (to === BookingStatus.PROVIDER_NO_SHOW) {
      return EventType.PROVIDER_NO_SHOW;
    }
    return EventType.STATUS_CHANGED;
  }

  // Auto-assign available provider
  autoAssignProvider(bookingId: string): Booking | null {
    const providers = db.prepare(`
      SELECT id FROM users WHERE role = ?
    `).all(UserRole.PROVIDER) as { id: string }[];

    if (providers.length === 0) {
      return null;
    }

    // Simple round-robin assignment
    const randomProvider = providers[Math.floor(Math.random() * providers.length)];
    return this.assignProvider(bookingId, randomProvider.id, 'system');
  }
}

export const bookingService = new BookingService();
