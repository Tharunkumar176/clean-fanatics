// Database types and enums
export enum BookingStatus {
  PENDING = 'pending',
  ASSIGNED = 'assigned',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  PROVIDER_REJECTED = 'provider_rejected',
  PROVIDER_NO_SHOW = 'provider_no_show'
}

export enum UserRole {
  CUSTOMER = 'customer',
  PROVIDER = 'provider',
  ADMIN = 'admin'
}

export enum EventType {
  BOOKING_CREATED = 'booking_created',
  PROVIDER_ASSIGNED = 'provider_assigned',
  PROVIDER_ACCEPTED = 'provider_accepted',
  PROVIDER_REJECTED = 'provider_rejected',
  STATUS_CHANGED = 'status_changed',
  BOOKING_CANCELLED = 'booking_cancelled',
  PROVIDER_NO_SHOW = 'provider_no_show',
  MANUAL_OVERRIDE = 'manual_override',
  RETRY_ATTEMPTED = 'retry_attempted'
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  created_at: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration_minutes: number;
}

export interface Booking {
  id: string;
  customer_id: string;
  provider_id: string | null;
  service_id: string;
  status: BookingStatus;
  scheduled_time: string;
  address: string;
  notes: string | null;
  retry_count: number;
  created_at: string;
  updated_at: string;
}

export interface BookingEvent {
  id: string;
  booking_id: string;
  event_type: EventType;
  actor_id: string | null;
  from_status: BookingStatus | null;
  to_status: BookingStatus | null;
  metadata: string | null;
  created_at: string;
}

export interface BookingWithDetails extends Booking {
  customer_name: string;
  provider_name: string | null;
  service_name: string;
  service_price: number;
}
