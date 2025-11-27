import { API_ENDPOINTS, getAuthHeaders } from '../config/api';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  phone: string;
  is_active: boolean;
  created_at: string;
}

export interface Facility {
  id: number;
  name: string;
  type: string;
  description: string;
  capacity: number;
  location: string;
  college: string;
  open_time: string;
  close_time: string;
  image_url: string;
  is_available: boolean;
  status: string;
  features: string;
  created_at: string;
}

export interface Booking {
  id: number;
  user_id: number;
  user_name: string;
  user_email: string;
  facility_id: number;
  facility_name: string;
  date: string;
  time_slot: string;
  status: string;
  notes: string;
  created_at: string;
}

export interface Maintenance {
  id: number;
  facility_id: number;
  facility_name: string;
  start_date: string;
  end_date: string;
  description: string;
  status: string;
  notes: string;
  created_at: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalFacilities: number;
  pendingBookings: number;
  totalRevenue: number;
  recentBookings: Booking[];
}

// Fetch all users
export const getAllUsers = async (): Promise<User[]> => {
  const response = await fetch(API_ENDPOINTS.AUTH.USERS, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error('Failed to fetch users');
  }

  const data = await response.json();
  return data.data || [];
};

// Delete user
export const deleteUser = async (userId: number): Promise<void> => {
  const response = await fetch(`${API_ENDPOINTS.AUTH.USERS}/${userId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error('Failed to delete user');
  }
};

// Fetch all facilities
export const getAllFacilities = async (): Promise<Facility[]> => {
  const response = await fetch(API_ENDPOINTS.FACILITIES.LIST, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error('Failed to fetch facilities');
  }

  const data = await response.json();
  return data.data || [];
};

// Create facility
export const createFacility = async (facility: Partial<Facility>): Promise<Facility> => {
  const response = await fetch(API_ENDPOINTS.FACILITIES.CREATE, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(facility),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to create facility');
  }

  const data = await response.json();
  return data.data;
};

// Update facility
export const updateFacility = async (id: number, facility: Partial<Facility>): Promise<Facility> => {
  const response = await fetch(API_ENDPOINTS.FACILITIES.UPDATE(id.toString()), {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(facility),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to update facility');
  }

  const data = await response.json();
  return data.data;
};

// Delete facility
export const deleteFacility = async (id: number): Promise<void> => {
  const response = await fetch(API_ENDPOINTS.FACILITIES.DELETE(id.toString()), {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error('Failed to delete facility');
  }
};

// Fetch all bookings
export const getAllBookings = async (filters?: { status?: string; facility_id?: string }): Promise<Booking[]> => {
  let url = API_ENDPOINTS.BOOKINGS.LIST;
  if (filters) {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.facility_id) params.append('facility_id', filters.facility_id);
    if (params.toString()) url += `?${params.toString()}`;
  }

  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error('Failed to fetch bookings');
  }

  const data = await response.json();
  return data.data || [];
};

// Update booking status
export const updateBookingStatus = async (id: number, status: string): Promise<Booking> => {
  const response = await fetch(API_ENDPOINTS.BOOKINGS.UPDATE_STATUS(id.toString()), {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to update booking status');
  }

  const data = await response.json();
  return data.data;
};

// Fetch all maintenance schedules
export const getAllMaintenance = async (filters?: { facility_id?: string; status?: string }): Promise<Maintenance[]> => {
  let url = API_ENDPOINTS.MAINTENANCE.LIST;
  if (filters) {
    const params = new URLSearchParams();
    if (filters.facility_id) params.append('facility_id', filters.facility_id);
    if (filters.status) params.append('status', filters.status);
    if (params.toString()) url += `?${params.toString()}`;
  }

  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error('Failed to fetch maintenance schedules');
  }

  const data = await response.json();
  return data.data || [];
};

// Create maintenance schedule
export const createMaintenance = async (maintenance: Partial<Maintenance>): Promise<Maintenance> => {
  const response = await fetch(API_ENDPOINTS.MAINTENANCE.CREATE, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(maintenance),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to create maintenance schedule');
  }

  const data = await response.json();
  return data.data;
};

// Update maintenance schedule
export const updateMaintenance = async (id: number, maintenance: Partial<Maintenance>): Promise<Maintenance> => {
  const response = await fetch(API_ENDPOINTS.MAINTENANCE.UPDATE(id.toString()), {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(maintenance),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to update maintenance schedule');
  }

  const data = await response.json();
  return data.data;
};

// Delete maintenance schedule
export const deleteMaintenance = async (id: number): Promise<void> => {
  const response = await fetch(API_ENDPOINTS.MAINTENANCE.DELETE(id.toString()), {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error('Failed to delete maintenance schedule');
  }
};

// Get dashboard stats
export const getDashboardStats = async (): Promise<DashboardStats> => {
  try {
    const [users, facilities, bookings] = await Promise.all([
      getAllUsers(),
      getAllFacilities(),
      getAllBookings({ status: 'Pending' }),
    ]);

    const allBookings = await getAllBookings();
    // Note: Revenue calculation removed since price_per_hour field no longer exists
    const totalRevenue = 0;

    const recentBookings = allBookings.slice(0, 10);

    return {
      totalUsers: users.length,
      totalFacilities: facilities.length,
      pendingBookings: bookings.length,
      totalRevenue,
      recentBookings,
    };
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return {
      totalUsers: 0,
      totalFacilities: 0,
      pendingBookings: 0,
      totalRevenue: 0,
      recentBookings: [],
    };
  }
};
