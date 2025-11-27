// API Configuration
export const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000/api/v1';

export const API_ENDPOINTS = {
  // Auth endpoints
  AUTH: {
    REGISTER: `${API_BASE_URL}/auth/register`,
    LOGIN: `${API_BASE_URL}/auth/login`,
    ADMIN_LOGIN: `${API_BASE_URL}/admin/login`,
    PROFILE: `${API_BASE_URL}/auth/profile`,
    UPDATE_PROFILE: `${API_BASE_URL}/auth/profile`,
    USERS: `${API_BASE_URL}/users`,
  },
  
  // Facility endpoints
  FACILITIES: {
    LIST: `${API_BASE_URL}/facilities`,
    GET: (id: string) => `${API_BASE_URL}/facilities/${id}`,
    CREATE: `${API_BASE_URL}/facilities`,
    UPDATE: (id: string) => `${API_BASE_URL}/facilities/${id}`,
    DELETE: (id: string) => `${API_BASE_URL}/facilities/${id}`,
    TYPES: `${API_BASE_URL}/facilities/types`,
    TIME_SLOTS: (id: string) => `${API_BASE_URL}/facilities/${id}/time-slots`,
  },
  
  // Booking endpoints
  BOOKINGS: {
    LIST: `${API_BASE_URL}/bookings`,
    GET: (id: string) => `${API_BASE_URL}/bookings/${id}`,
    CREATE: `${API_BASE_URL}/bookings`,
    UPDATE: (id: string) => `${API_BASE_URL}/bookings/${id}`,
    CANCEL: (id: string) => `${API_BASE_URL}/bookings/${id}`,
    HISTORY: `${API_BASE_URL}/bookings/history`,
    AVAILABLE_SLOTS: `${API_BASE_URL}/bookings/available-slots`,
    UPDATE_STATUS: (id: string) => `${API_BASE_URL}/bookings/${id}/status`,
    // Calendar endpoints
    CALENDAR: `${API_BASE_URL}/bookings/calendar`,
    AVAILABLE_SLOTS_DETAILED: `${API_BASE_URL}/bookings/available-slots-detailed`,
    STATISTICS: `${API_BASE_URL}/bookings/statistics`,
  },

  // Maintenance endpoints
  MAINTENANCE: {
    LIST: `${API_BASE_URL}/maintenance`,
    GET: (id: string) => `${API_BASE_URL}/maintenance/${id}`,
    CREATE: `${API_BASE_URL}/maintenance`,
    UPDATE: (id: string) => `${API_BASE_URL}/maintenance/${id}`,
    DELETE: (id: string) => `${API_BASE_URL}/maintenance/${id}`,
  },
};

// Helper function to get auth token
export const getAuthToken = (): string | null => {
  return localStorage.getItem('auth_token');
};

// Helper function to set auth token
export const setAuthToken = (token: string): void => {
  localStorage.setItem('auth_token', token);
};

// Helper function to remove auth token
export const removeAuthToken = (): void => {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('role');
  localStorage.removeItem('user_id');
  localStorage.removeItem('user_name');
  localStorage.removeItem('user_email');
};

// Helper function to set user data after login
export const setUserData = (token: string, role: string, userId: string, name: string, email: string): void => {
  localStorage.setItem('auth_token', token);
  localStorage.setItem('role', role);
  localStorage.setItem('user_id', userId);
  localStorage.setItem('user_name', name);
  localStorage.setItem('user_email', email);
};

// Helper function to get user role
export const getUserRole = (): string | null => {
  return localStorage.getItem('role');
};

// Helper function to check if user is admin
export const isAdmin = (): boolean => {
  return getUserRole() === 'admin';
};

// Helper function to check if user is authenticated
export const isAuthenticated = (): boolean => {
  return !!getAuthToken() && !!getUserRole();
};

// Helper function to get auth headers
export const getAuthHeaders = (): HeadersInit => {
  const token = getAuthToken();
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};
