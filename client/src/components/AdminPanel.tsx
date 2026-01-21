import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { BookingWithDetails, User, BookingStatus } from '../types';
import { formatDate, getStatusColor, formatStatus } from '../utils';

interface AdminPanelProps {
  currentUser: User;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ currentUser }) => {
  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [providers, setProviders] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [bookingsData, providersData] = await Promise.all([
        api.getBookings(),
        api.getUsers('provider'),
      ]);
      setBookings(bookingsData);
      setProviders(providersData);
    } catch (err: any) {
      console.error('Admin panel load error:', err);
      setError(`Failed to load data: ${err.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignProvider = async (bookingId: string) => {
    const providerId = prompt('Enter provider ID:');
    if (!providerId) return;

    try {
      await api.assignProvider(bookingId, providerId, currentUser.id);
      setSuccess('Provider assigned!');
      loadData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError('Failed to assign provider: ' + err.message);
    }
  };

  const handleStatusOverride = async (bookingId: string) => {
    const newStatus = prompt(
      'Enter new status:\n' +
      '1. pending\n' +
      '2. assigned\n' +
      '3. in_progress\n' +
      '4. completed\n' +
      '5. cancelled\n' +
      '6. provider_rejected\n' +
      '7. provider_no_show'
    );
    
    if (!newStatus) return;

    try {
      await api.updateBookingStatus(bookingId, newStatus as BookingStatus, currentUser.id, true);
      setSuccess('Status updated (admin override)');
      loadData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError('Failed to update status: ' + err.message);
    }
  };

  const handleMarkNoShow = async (bookingId: string) => {
    if (!confirm('Mark provider as no-show?')) return;

    try {
      await api.markNoShow(bookingId, currentUser.id);
      setSuccess('Marked as no-show');
      loadData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError('Failed to mark no-show: ' + err.message);
    }
  };

  const handleAutoAssign = async (bookingId: string) => {
    try {
      await api.autoAssignProvider(bookingId);
      setSuccess('Provider auto-assigned!');
      loadData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError('Failed to auto-assign: ' + err.message);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === BookingStatus.PENDING).length,
    assigned: bookings.filter(b => b.status === BookingStatus.ASSIGNED).length,
    inProgress: bookings.filter(b => b.status === BookingStatus.IN_PROGRESS).length,
    completed: bookings.filter(b => b.status === BookingStatus.COMPLETED).length,
    cancelled: bookings.filter(b => b.status === BookingStatus.CANCELLED).length,
    problems: bookings.filter(b => 
      b.status === BookingStatus.PROVIDER_REJECTED || 
      b.status === BookingStatus.PROVIDER_NO_SHOW
    ).length,
  };

  return (
    <div className="space-y-6">
      <div className="bg-white shadow-md rounded-lg p-6">
        <h2 className="text-2xl font-bold mb-6">Admin Operations Panel</h2>
        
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

        {/* Statistics Dashboard */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded">
            <p className="text-3xl font-bold text-blue-600">{stats.total}</p>
            <p className="text-sm text-gray-600">Total Bookings</p>
          </div>
          <div className="bg-yellow-50 p-4 rounded">
            <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
            <p className="text-sm text-gray-600">Pending</p>
          </div>
          <div className="bg-purple-50 p-4 rounded">
            <p className="text-3xl font-bold text-purple-600">{stats.inProgress}</p>
            <p className="text-sm text-gray-600">In Progress</p>
          </div>
          <div className="bg-green-50 p-4 rounded">
            <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
            <p className="text-sm text-gray-600">Completed</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="bg-gray-50 p-4 rounded">
            <p className="text-2xl font-bold text-gray-600">{stats.assigned}</p>
            <p className="text-sm text-gray-600">Assigned</p>
          </div>
          <div className="bg-red-50 p-4 rounded">
            <p className="text-2xl font-bold text-red-600">{stats.problems}</p>
            <p className="text-sm text-gray-600">Problems</p>
          </div>
          <div className="bg-gray-50 p-4 rounded">
            <p className="text-2xl font-bold text-gray-600">{providers.length}</p>
            <p className="text-sm text-gray-600">Providers</p>
          </div>
        </div>
      </div>

      {/* All Bookings with Admin Actions */}
      <div className="bg-white shadow-md rounded-lg p-6">
        <h3 className="text-xl font-bold mb-4">All Bookings</h3>
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div key={booking.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="font-semibold">{booking.service_name}</h4>
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${getStatusColor(booking.status)}`}>
                      {formatStatus(booking.status)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                    <p>ID: {booking.id.substring(0, 8)}...</p>
                    <p>Customer: {booking.customer_name}</p>
                    <p>Provider: {booking.provider_name || 'Not assigned'}</p>
                    <p>Scheduled: {formatDate(booking.scheduled_time)}</p>
                    <p>Address: {booking.address}</p>
                  </div>
                  {booking.retry_count > 0 && (
                    <p className="text-xs text-orange-600 mt-2">
                      ⚠️ Retry count: {booking.retry_count}
                    </p>
                  )}
                </div>
              </div>

              {/* Admin Actions */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-4">
                <button
                  onClick={() => handleAssignProvider(booking.id)}
                  className="bg-blue-600 text-white py-2 px-3 rounded hover:bg-blue-700 text-sm"
                  disabled={booking.status === BookingStatus.COMPLETED || booking.status === BookingStatus.CANCELLED}
                >
                  Assign Provider
                </button>
                <button
                  onClick={() => handleAutoAssign(booking.id)}
                  className="bg-indigo-600 text-white py-2 px-3 rounded hover:bg-indigo-700 text-sm"
                  disabled={booking.status !== BookingStatus.PENDING}
                >
                  Auto-Assign
                </button>
                <button
                  onClick={() => handleStatusOverride(booking.id)}
                  className="bg-purple-600 text-white py-2 px-3 rounded hover:bg-purple-700 text-sm"
                >
                  Override Status
                </button>
                <button
                  onClick={() => handleMarkNoShow(booking.id)}
                  className="bg-orange-600 text-white py-2 px-3 rounded hover:bg-orange-700 text-sm"
                  disabled={booking.status !== BookingStatus.ASSIGNED}
                >
                  Mark No-Show
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Available Providers */}
      <div className="bg-white shadow-md rounded-lg p-6">
        <h3 className="text-xl font-bold mb-4">Available Providers</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {providers.map((provider) => {
            const providerBookings = bookings.filter(b => b.provider_id === provider.id);
            const activeBookings = providerBookings.filter(b => 
              b.status === BookingStatus.ASSIGNED || b.status === BookingStatus.IN_PROGRESS
            );
            
            return (
              <div key={provider.id} className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold">{provider.name}</h4>
                <p className="text-sm text-gray-600">{provider.email}</p>
                <p className="text-xs text-gray-500 mt-2">ID: {provider.id}</p>
                <div className="mt-3 pt-3 border-t">
                  <p className="text-sm">
                    <span className="font-medium">Active:</span> {activeBookings.length}
                  </p>
                  <p className="text-sm">
                    <span className="font-medium">Total:</span> {providerBookings.length}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
