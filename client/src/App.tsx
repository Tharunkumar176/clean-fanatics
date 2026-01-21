import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { api } from './api';
import { User, UserRole } from './types';
import { CreateBooking } from './components/CreateBooking';
import { BookingList } from './components/BookingList';
import { ProviderDashboard } from './components/ProviderDashboard';
import { AdminPanel } from './components/AdminPanel';

function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [activeTab, setActiveTab] = useState<'customer' | 'provider' | 'admin'>('customer');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const data = await api.getUsers();
      setUsers(data);
      // Default to first customer
      const defaultUser = data.find((u: User) => u.role === UserRole.CUSTOMER);
      if (defaultUser) {
        setCurrentUser(defaultUser);
      }
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookingCreated = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-red-600">No users available</div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold text-blue-600">Clean Fanatics</h1>
                <p className="text-sm text-gray-600">Home Services Booking System</p>
              </div>
            </div>

            {/* Navigation */}
            <nav className="mt-4 flex gap-4">
              <button
                onClick={() => setActiveTab('customer')}
                className={`px-4 py-2 rounded ${activeTab === 'customer' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
              >
                Customer
              </button>
              <button
                onClick={() => setActiveTab('provider')}
                className={`px-4 py-2 rounded ${activeTab === 'provider' ? 'bg-purple-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
              >
                Provider
              </button>
              <button
                onClick={() => setActiveTab('admin')}
                className={`px-4 py-2 rounded ${activeTab === 'admin' ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
              >
                Admin
              </button>
            </nav>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 py-8">
          <Routes>
            <Route
              path="/"
              element={
                <div>
                  {/* Customer Tab */}
                  {activeTab === 'customer' && (
                    <div>
                      <h2 className="text-2xl font-bold mb-6 text-blue-600">Customer View</h2>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <CreateBooking 
                          currentUser={users.find(u => u.role === UserRole.CUSTOMER) || users[0] || currentUser} 
                          onBookingCreated={handleBookingCreated} 
                        />
                        <BookingList 
                          currentUser={users.find(u => u.role === UserRole.CUSTOMER) || users[0] || currentUser} 
                          refreshTrigger={refreshTrigger} 
                        />
                      </div>
                    </div>
                  )}

                  {/* Provider Tab */}
                  {activeTab === 'provider' && (
                    <div>
                      <h2 className="text-2xl font-bold mb-6 text-purple-600">Provider View</h2>
                      <ProviderDashboard 
                        currentUser={users.find(u => u.role === UserRole.PROVIDER) || users[0] || currentUser} 
                      />
                    </div>
                  )}

                  {/* Admin Tab */}
                  {activeTab === 'admin' && (
                    <div>
                      <h2 className="text-2xl font-bold mb-6 text-red-600">Admin View</h2>
                      <AdminPanel 
                        currentUser={users.find(u => u.role === UserRole.ADMIN) || users[0] || currentUser} 
                      />
                    </div>
                  )}
                </div>
              }
            />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="bg-white border-t mt-12">
          <div className="max-w-7xl mx-auto px-4 py-6 text-center text-sm text-gray-600">
            <p>Clean Fanatics Booking System - Technical Assignment</p>
            <p className="mt-1">
              Demo includes: Booking lifecycle management, State machine, Provider workflow, Admin panel, Event logging
            </p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
