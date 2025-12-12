/**
 * API Client for WinSphere Frontend
 * Connects to backend running on port 4000
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

// Get token from localStorage (client-side only)
const getToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
};

// Set token to localStorage
export const setToken = (token: string): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('token', token);
  }
};

// Remove token from localStorage
export const removeToken = (): void => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('token');
  }
};

// Generic fetch wrapper
const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
  const token = getToken();
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'API request failed');
  }

  return data;
};

/**
 * Authentication API
 */
export const authAPI = {
  register: async (userData: {
    name: string;
    email: string;
    password: string;
    phone: string;
    state?: string;
  }) => {
    const data = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    if (data.token) setToken(data.token);
    return data;
  },

  login: async (credentials: { email: string; password: string }) => {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    if (data.token) setToken(data.token);
    return data;
  },

  logout: () => {
    removeToken();
  },

  getProfile: async () => {
    return apiFetch('/auth/me');
  },
};

/**
 * Raffle API
 */
export const raffleAPI = {
  getAll: async (params?: { status?: string; featured?: boolean }) => {
    const query = new URLSearchParams();
    if (params?.status) query.append('status', params.status);
    if (params?.featured) query.append('featured', 'true');
    
    return apiFetch(`/raffles?${query.toString()}`);
  },

  getById: async (id: string) => {
    return apiFetch(`/raffles/${id}`);
  },

  create: async (raffleData: any) => {
    return apiFetch('/raffles', {
      method: 'POST',
      body: JSON.stringify(raffleData),
    });
  },

  update: async (id: string, raffleData: any) => {
    return apiFetch(`/raffles/${id}`, {
      method: 'PUT',
      body: JSON.stringify(raffleData),
    });
  },

  getMyTickets: async (raffleId: string) => {
    return apiFetch(`/raffles/${raffleId}/my-tickets`);
  },
};

/**
 * Ticket API
 */
export const ticketAPI = {
  purchase: async (data: { raffleId: string; quantity: number }) => {
    return apiFetch('/tickets/purchase', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  verifyPayment: async (data: { transactionId: string; paymentId: string }) => {
    return apiFetch('/tickets/verify-payment', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getMyTickets: async () => {
    return apiFetch('/tickets/my-tickets');
  },
};

export default {
  auth: authAPI,
  raffles: raffleAPI,
  tickets: ticketAPI,
};
