import { BookingStatus } from './types';

export const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString();
};

export const formatShortDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString();
};

export const formatTime = (dateString: string) => {
  return new Date(dateString).toLocaleTimeString();
};

export const getStatusColor = (status: BookingStatus): string => {
  switch (status) {
    case BookingStatus.PENDING:
      return 'bg-yellow-100 text-yellow-800';
    case BookingStatus.ASSIGNED:
      return 'bg-blue-100 text-blue-800';
    case BookingStatus.IN_PROGRESS:
      return 'bg-purple-100 text-purple-800';
    case BookingStatus.COMPLETED:
      return 'bg-green-100 text-green-800';
    case BookingStatus.CANCELLED:
      return 'bg-gray-100 text-gray-800';
    case BookingStatus.PROVIDER_REJECTED:
      return 'bg-red-100 text-red-800';
    case BookingStatus.PROVIDER_NO_SHOW:
      return 'bg-orange-100 text-orange-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export const formatStatus = (status: BookingStatus): string => {
  return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
};

export const formatCurrency = (amount: number): string => {
  return `$${amount.toFixed(2)}`;
};
