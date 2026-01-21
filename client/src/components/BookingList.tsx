import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { BookingWithDetails, BookingEvent, User, BookingStatus } from '../types';
import { formatDate, getStatusColor, formatStatus } from '../utils';

interface BookingListProps {
  currentUser: User;
  refreshTrigger?: number;
}

export const BookingList: React.FC<BookingListProps> = ({ currentUser, refreshTrigger }) => {
  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<BookingWithDetails | null>(null);
  const [events, setEvents] = useState<BookingEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    loadBookings();
  }, [currentUser, refreshTrigger]);

  const loadBookings = async () => {
    setLoading(true);
    try {
      let data;
      if (currentUser.role === 'customer') {
        data = await api.getBookings({ customerId: currentUser.id });
      } else if (currentUser.role === 'provider') {
        data = await api.getBookings({ providerId: currentUser.id });
      } else {
        data = await api.getBookings();
      }
      setBookings(data);
    } catch (err: any) {
      setError('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const loadBookingDetails = async (booking: BookingWithDetails) => {
    try {
      const eventData = await api.getBookingEvents(booking.id);
      setEvents(eventData);
      setSelectedBooking(booking);
    } catch (err: any) {
      setError('Failed to load booking details');
    }
  };

  const handleCancel = async (bookingId: string) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    
    try {
      await api.cancelBooking(bookingId, currentUser.id, 'Cancelled by user');
      loadBookings();
      setSelectedBooking(null);
    } catch (err: any) {
      setError('Failed to cancel booking');
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading bookings...</div>;
  }

  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      <h2 className="text-2xl font-bold mb-6">
        {currentUser.role === 'customer' ? 'My Bookings' : 
         currentUser.role === 'provider' ? 'Assigned Bookings' : 
         'All Bookings'}
      </h2>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
          {error}
        </div>
      )}

      {bookings.length === 0 ? (
        <p className="text-gray-600">No bookings found.</p>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition cursor-pointer"
              onClick={() => loadBookingDetails(booking)}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold">{booking.service_name}</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Customer: {booking.customer_name}
                  </p>
                  {booking.provider_name && (
                    <p className="text-sm text-gray-600">
                      Provider: {booking.provider_name}
                    </p>
                  )}
                  <p className="text-sm text-gray-600">
                    Scheduled: {formatDate(booking.scheduled_time)}
                  </p>
                  <p className="text-sm text-gray-600">
                    Address: {booking.address}
                  </p>
                  {booking.notes && (
                    <p className="text-sm text-gray-600 mt-1 italic">
                      Notes: {booking.notes}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(booking.status)}`}>
                    {formatStatus(booking.status)}
                  </span>
                  {booking.retry_count > 0 && (
                    <p className="text-xs text-orange-600 mt-1">
                      Retries: {booking.retry_count}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold">Booking Details</h3>
              <button
                onClick={() => setSelectedBooking(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 mb-6">
              <p><strong>ID:</strong> {selectedBooking.id}</p>
              <p><strong>Service:</strong> {selectedBooking.service_name}</p>
              <p><strong>Customer:</strong> {selectedBooking.customer_name}</p>
              <p><strong>Provider:</strong> {selectedBooking.provider_name || 'Not assigned'}</p>
              <p><strong>Status:</strong> <span className={`px-2 py-1 rounded text-xs ${getStatusColor(selectedBooking.status)}`}>
                {formatStatus(selectedBooking.status)}
              </span></p>
              <p><strong>Scheduled:</strong> {formatDate(selectedBooking.scheduled_time)}</p>
              <p><strong>Address:</strong> {selectedBooking.address}</p>
              {selectedBooking.notes && <p><strong>Notes:</strong> {selectedBooking.notes}</p>}
              <p><strong>Created:</strong> {formatDate(selectedBooking.created_at)}</p>
              <p><strong>Retry Count:</strong> {selectedBooking.retry_count}</p>
            </div>

            <div className="mb-6">
              <h4 className="font-semibold mb-3">Event History</h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {events.map((event) => (
                  <div key={event.id} className="text-sm border-l-2 border-blue-500 pl-3 py-1">
                    <p className="font-medium">{event.event_type.replace(/_/g, ' ').toUpperCase()}</p>
                    <p className="text-gray-600 text-xs">
                      {formatDate(event.created_at)}
                      {event.from_status && event.to_status && (
                        <> • {formatStatus(event.from_status)} → {formatStatus(event.to_status)}</>
                      )}
                    </p>
                    {event.metadata && (
                      <p className="text-gray-500 text-xs">{event.metadata}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {(selectedBooking.status === BookingStatus.PENDING || 
              selectedBooking.status === BookingStatus.ASSIGNED) && (
              <button
                onClick={() => handleCancel(selectedBooking.id)}
                className="w-full bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700"
              >
                Cancel Booking
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
