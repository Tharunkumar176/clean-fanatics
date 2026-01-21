import express, { Request, Response } from 'express';
import { body, param, validationResult } from 'express-validator';
import { bookingService } from '../bookingService';
import { BookingStatus, UserRole } from '../types';

export const bookingRoutes = express.Router();

// Validation middleware
const validate = (req: Request, res: Response, next: Function) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// Create a booking
bookingRoutes.post(
  '/',
  [
    body('customerId').notEmpty().withMessage('Customer ID is required'),
    body('serviceId').notEmpty().withMessage('Service ID is required'),
    body('scheduledTime').isISO8601().withMessage('Valid scheduled time is required'),
    body('address').notEmpty().withMessage('Address is required'),
  ],
  validate,
  (req: Request, res: Response) => {
    try {
      const { customerId, serviceId, scheduledTime, address, notes, autoAssign } = req.body;
      
      const booking = bookingService.createBooking(
        customerId,
        serviceId,
        scheduledTime,
        address,
        notes
      );

      // Auto-assign provider if requested
      if (autoAssign) {
        const assigned = bookingService.autoAssignProvider(booking.id);
        if (assigned) {
          return res.status(201).json(bookingService.getBookingWithDetails(assigned.id));
        }
      }

      res.status(201).json(bookingService.getBookingWithDetails(booking.id));
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
);

// Get all bookings
bookingRoutes.get('/', (req: Request, res: Response) => {
  try {
    const { customerId, providerId } = req.query;

    let bookings;
    if (customerId) {
      bookings = bookingService.getCustomerBookings(customerId as string);
    } else if (providerId) {
      bookings = bookingService.getProviderBookings(providerId as string);
    } else {
      bookings = bookingService.getAllBookingsWithDetails();
    }

    res.json(bookings);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Get booking by ID
bookingRoutes.get('/:id', (req: Request, res: Response) => {
  try {
    const booking = bookingService.getBookingWithDetails(req.params.id);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    res.json(booking);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Assign provider to booking
bookingRoutes.post(
  '/:id/assign',
  [
    param('id').notEmpty(),
    body('providerId').notEmpty().withMessage('Provider ID is required'),
    body('actorId').notEmpty().withMessage('Actor ID is required'),
  ],
  validate,
  (req: Request, res: Response) => {
    try {
      const { providerId, actorId } = req.body;
      const booking = bookingService.assignProvider(req.params.id, providerId, actorId);
      res.json(bookingService.getBookingWithDetails(booking.id));
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
);

// Provider accepts booking
bookingRoutes.post(
  '/:id/accept',
  [
    param('id').notEmpty(),
    body('providerId').notEmpty().withMessage('Provider ID is required'),
  ],
  validate,
  (req: Request, res: Response) => {
    try {
      const { providerId } = req.body;
      const booking = bookingService.acceptBooking(req.params.id, providerId);
      res.json(bookingService.getBookingWithDetails(booking.id));
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
);

// Provider rejects booking
bookingRoutes.post(
  '/:id/reject',
  [
    param('id').notEmpty(),
    body('providerId').notEmpty().withMessage('Provider ID is required'),
  ],
  validate,
  (req: Request, res: Response) => {
    try {
      const { providerId, reason } = req.body;
      const booking = bookingService.rejectBooking(req.params.id, providerId, reason);
      res.json(bookingService.getBookingWithDetails(booking.id));
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
);

// Update booking status
bookingRoutes.patch(
  '/:id/status',
  [
    param('id').notEmpty(),
    body('status').isIn(Object.values(BookingStatus)).withMessage('Invalid status'),
    body('actorId').notEmpty().withMessage('Actor ID is required'),
  ],
  validate,
  (req: Request, res: Response) => {
    try {
      const { status, actorId, isAdmin, metadata } = req.body;
      const booking = bookingService.updateBookingStatus(
        req.params.id,
        status,
        actorId,
        isAdmin || false,
        metadata
      );
      res.json(bookingService.getBookingWithDetails(booking.id));
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
);

// Cancel booking
bookingRoutes.post(
  '/:id/cancel',
  [
    param('id').notEmpty(),
    body('actorId').notEmpty().withMessage('Actor ID is required'),
  ],
  validate,
  (req: Request, res: Response) => {
    try {
      const { actorId, reason } = req.body;
      const booking = bookingService.cancelBooking(req.params.id, actorId, reason);
      res.json(bookingService.getBookingWithDetails(booking.id));
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
);

// Mark provider as no-show
bookingRoutes.post(
  '/:id/no-show',
  [
    param('id').notEmpty(),
    body('actorId').notEmpty().withMessage('Actor ID is required'),
  ],
  validate,
  (req: Request, res: Response) => {
    try {
      const { actorId } = req.body;
      const booking = bookingService.markNoShow(req.params.id, actorId);
      res.json(bookingService.getBookingWithDetails(booking.id));
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
);

// Get booking events (audit log)
bookingRoutes.get('/:id/events', (req: Request, res: Response) => {
  try {
    const events = bookingService.getBookingEvents(req.params.id);
    res.json(events);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Auto-assign provider
bookingRoutes.post('/:id/auto-assign', (req: Request, res: Response) => {
  try {
    const booking = bookingService.autoAssignProvider(req.params.id);
    if (!booking) {
      return res.status(400).json({ error: 'No available providers' });
    }
    res.json(bookingService.getBookingWithDetails(booking.id));
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});
