import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { BookingWithDetails, User, BookingStatus } from '../types';
import { formatDate, getStatusColor, formatStatus } from '../utils';

interface ProviderDashboardProps {
  currentUser: User;
}

export const ProviderDashboard: React.FC<ProviderDashboardProps> = ({ currentUser }) => {
  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const data = await api.getBookings({ providerId: currentUser.id });
      setBookings(data);
    } catch (err: any) {
      setError('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (bookingId: string) => {
    const reason = prompt('Reason for rejection:');
    if (!reason) return;

    try {
      await api.rejectBooking(bookingId, currentUser.id, reason);
      setSuccess('Booking rejected');
      loadBookings();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError('Failed to reject booking: ' + err.message);
    }
  };

  const handleStatusUpdate = async (bookingId: string, newStatus: BookingStatus) => {
    try {
      await api.updateBookingStatus(bookingId, newStatus, currentUser.id, false);
      setSuccess('Status updated!');
      loadBookings();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError('Failed to update status: ' + err.message);
    }
  };

  const assignedBookings = bookings.filter(b => b.provider_id === currentUser.id);
  const availableBookings = bookings.filter(b => !b.provider_id);

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="bg-white shadow-md rounded-lg p-6">
        <h2 className="text-2xl font-bold mb-6">Provider Dashboard</h2>
        
        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
            {error}
          </div>
        )}
        
        {success && (
          <div className="mb-4 p-3 bg-green-100 text-green-700 rounded">
            {success}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded">
            <p className="text-2xl font-bold text-blue-600">{assignedBookings.length}</p>
            <p className="text-sm text-gray-600">Assigned</p>
          </div>
          <div className="bg-green-50 p-4 rounded">
            <p className="text-2xl font-bold text-green-600">
              {assignedBookings.filter(b => b.status === BookingStatus.COMPLETED).length}
            </p>
            <p className="text-sm text-gray-600">Completed</p>
          </div>
          <div className="bg-yellow-50 p-4 rounded">
            <p className="text-2xl font-bold text-yellow-600">{availableBookings.length}</p>
            <p className="text-sm text-gray-600">Available</p>
          </div>
        </div>
      </div>

      {/* My Assigned Bookings */}
      <div className="bg-white shadow-md rounded-lg p-6">
        <h3 className="text-xl font-bold mb-4">My Assigned Bookings</h3>
        {assignedBookings.length === 0 ? (
          <p className="text-gray-600">No assigned bookings</p>
        ) : (
          <div className="space-y-4">
            {assignedBookings.map((booking) => (
              <div key={booking.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-semibold text-lg">{booking.service_name}</h4>
                    <p className="text-sm text-gray-600">Customer: {booking.customer_name}</p>
                    <p className="text-sm text-gray-600">Scheduled: {formatDate(booking.scheduled_time)}</p>
                    <p className="text-sm text-gray-600">Address: {booking.address}</p>
                    {booking.notes && <p className="text-sm text-gray-500 italic mt-1">{booking.notes}</p>}
                  </div>
                  <div className="text-right">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(booking.status)}`}>
                      {formatStatus(booking.status)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 mt-4">
                  {booking.status === BookingStatus.ASSIGNED && (
                    <>
                      <button
                        onClick={() => handleStatusUpdate(booking.id, BookingStatus.IN_PROGRESS)}
                        className="flex-1 bg-purple-600 text-white py-2 px-4 rounded hover:bg-purple-700"
                      >
                        Start Job
                      </button>
                      <button
                        onClick={() => handleReject(booking.id)}
                        className="bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {booking.status === BookingStatus.IN_PROGRESS && (
                    <button
                      onClick={() => handleStatusUpdate(booking.id, BookingStatus.COMPLETED)}
                      className="flex-1 bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700"
                    >
                      Mark Complete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Available Bookings */}
      {availableBookings.length > 0 && (
        <div className="bg-white shadow-md rounded-lg p-6">
          <h3 className="text-xl font-bold mb-4">Available Bookings</h3>
          <div className="space-y-4">
            {availableBookings.map((booking) => (
              <div key={booking.id} className="border border-gray-200 rounded-lg p-4">
                <div>
                  <h4 className="font-semibold text-lg">{booking.service_name}</h4>
                  <p className="text-sm text-gray-600">Customer: {booking.customer_name}</p>
                  <p className="text-sm text-gray-600">Scheduled: {formatDate(booking.scheduled_time)}</p>
                  <p className="text-sm text-gray-600">Address: {booking.address}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
