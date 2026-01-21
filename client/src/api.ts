const API_BASE_URL = '/api';

export const api = {
  // Bookings
  createBooking: async (data: {
    customerId: string;
    serviceId: string;
    scheduledTime: string;
    address: string;
    notes?: string;
    autoAssign?: boolean;
  }) => {
    const response = await fetch(`${API_BASE_URL}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error(await response.text());
    return response.json();
  },

  getBookings: async (filters?: { customerId?: string; providerId?: string }) => {
    const params = new URLSearchParams();
    if (filters?.customerId) params.append('customerId', filters.customerId);
    if (filters?.providerId) params.append('providerId', filters.providerId);
    
    const response = await fetch(`${API_BASE_URL}/bookings?${params}`);
    if (!response.ok) throw new Error(await response.text());
    return response.json();
  },

  getBooking: async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/bookings/${id}`);
    if (!response.ok) throw new Error(await response.text());
    return response.json();
  },

  assignProvider: async (bookingId: string, providerId: string, actorId: string) => {
    const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/assign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ providerId, actorId }),
    });
    if (!response.ok) throw new Error(await response.text());
    return response.json();
  },

  acceptBooking: async (bookingId: string, providerId: string) => {
    const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/accept`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ providerId }),
    });
    if (!response.ok) throw new Error(await response.text());
    return response.json();
  },

  rejectBooking: async (bookingId: string, providerId: string, reason?: string) => {
    const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ providerId, reason }),
    });
    if (!response.ok) throw new Error(await response.text());
    return response.json();
  },

  updateBookingStatus: async (
    bookingId: string,
    status: string,
    actorId: string,
    isAdmin: boolean,
    metadata?: any
  ) => {
    const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, actorId, isAdmin, metadata }),
    });
    if (!response.ok) throw new Error(await response.text());
    return response.json();
  },

  cancelBooking: async (bookingId: string, actorId: string, reason?: string) => {
    const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/cancel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actorId, reason }),
    });
    if (!response.ok) throw new Error(await response.text());
    return response.json();
  },

  markNoShow: async (bookingId: string, actorId: string) => {
    const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/no-show`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actorId }),
    });
    if (!response.ok) throw new Error(await response.text());
    return response.json();
  },

  getBookingEvents: async (bookingId: string) => {
    const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/events`);
    if (!response.ok) throw new Error(await response.text());
    return response.json();
  },

  autoAssignProvider: async (bookingId: string) => {
    const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/auto-assign`, {
      method: 'POST',
    });
    if (!response.ok) throw new Error(await response.text());
    return response.json();
  },

  // Users
  getUsers: async (role?: string) => {
    const params = role ? `?role=${role}` : '';
    const response = await fetch(`${API_BASE_URL}/users${params}`);
    if (!response.ok) throw new Error(await response.text());
    return response.json();
  },

  getUser: async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/users/${id}`);
    if (!response.ok) throw new Error(await response.text());
    return response.json();
  },

  // Services
  getServices: async () => {
    const response = await fetch(`${API_BASE_URL}/services`);
    if (!response.ok) throw new Error(await response.text());
    return response.json();
  },

  getService: async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/services/${id}`);
    if (!response.ok) throw new Error(await response.text());
    return response.json();
  },
};
