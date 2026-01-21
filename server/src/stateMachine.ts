import { BookingStatus, EventType } from './types';

// State machine for booking lifecycle
const VALID_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  [BookingStatus.PENDING]: [
    BookingStatus.ASSIGNED,
    BookingStatus.CANCELLED,
  ],
  [BookingStatus.ASSIGNED]: [
    BookingStatus.IN_PROGRESS,
    BookingStatus.PROVIDER_REJECTED,
    BookingStatus.PROVIDER_NO_SHOW,
    BookingStatus.CANCELLED,
  ],
  [BookingStatus.IN_PROGRESS]: [
    BookingStatus.COMPLETED,
    BookingStatus.CANCELLED,
  ],
  [BookingStatus.COMPLETED]: [],
  [BookingStatus.CANCELLED]: [],
  [BookingStatus.PROVIDER_REJECTED]: [
    BookingStatus.PENDING, // Can be reassigned
    BookingStatus.CANCELLED,
  ],
  [BookingStatus.PROVIDER_NO_SHOW]: [
    BookingStatus.PENDING, // Can be reassigned
    BookingStatus.CANCELLED,
  ],
};

export function isValidTransition(from: BookingStatus, to: BookingStatus): boolean {
  return VALID_TRANSITIONS[from]?.includes(to) ?? false;
}

export function canTransition(from: BookingStatus, to: BookingStatus, isAdmin: boolean): boolean {
  // Admins can override any state
  if (isAdmin) {
    return true;
  }
  return isValidTransition(from, to);
}

export function getNextPossibleStates(currentStatus: BookingStatus): BookingStatus[] {
  return VALID_TRANSITIONS[currentStatus] || [];
}
