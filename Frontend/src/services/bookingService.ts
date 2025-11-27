import { API_ENDPOINTS, getAuthHeaders } from '../config/api';

export interface Booking {
  id: number;
  user_id: number;
  facility_id: number;
  facility_name?: string;
  user_name?: string;
  user_email?: string;
  date: string;
  time_slot: string;
  status: 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed';
  total_price?: number;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface BookingResponse {
  success: boolean;
  message: string;
  data?: Booking | Booking[];
}

export interface CreateBookingData {
  facility_id: number;
  date: string;
  time_slot: string;
  notes?: string;
}

export interface AvailableSlot {
  start_time: string;
  end_time: string;
  is_available: boolean;
}

class BookingService {
  async getAllBookings(filters?: {
    status?: string;
    facility_id?: string;
  }): Promise<BookingResponse> {
    try {
      let url = API_ENDPOINTS.BOOKINGS.LIST;
      
      if (filters) {
        const params = new URLSearchParams();
        if (filters.status) params.append('status', filters.status);
        if (filters.facility_id) params.append('facility_id', filters.facility_id);
        
        if (params.toString()) {
          url += `?${params.toString()}`;
        }
      }

      const response = await fetch(url, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Get bookings error:', error);
      return {
        success: false,
        message: 'Network error. Please check your connection.',
      };
    }
  }

  async getBooking(id: string): Promise<BookingResponse> {
    try {
      const response = await fetch(API_ENDPOINTS.BOOKINGS.GET(id), {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Get booking error:', error);
      return {
        success: false,
        message: 'Network error. Please check your connection.',
      };
    }
  }

  async createBooking(data: CreateBookingData): Promise<BookingResponse> {
    try {
      const response = await fetch(API_ENDPOINTS.BOOKINGS.CREATE, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Create booking error:', error);
      return {
        success: false,
        message: 'Network error. Please check your connection.',
      };
    }
  }

  async updateBooking(id: string, data: Partial<CreateBookingData>): Promise<BookingResponse> {
    try {
      const response = await fetch(API_ENDPOINTS.BOOKINGS.UPDATE(id), {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Update booking error:', error);
      return {
        success: false,
        message: 'Network error. Please check your connection.',
      };
    }
  }

  async cancelBooking(id: string): Promise<BookingResponse> {
    try {
      const response = await fetch(API_ENDPOINTS.BOOKINGS.CANCEL(id), {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Cancel booking error:', error);
      return {
        success: false,
        message: 'Network error. Please check your connection.',
      };
    }
  }

  async getBookingHistory(): Promise<BookingResponse> {
    try {
      const response = await fetch(API_ENDPOINTS.BOOKINGS.HISTORY, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Get booking history error:', error);
      return {
        success: false,
        message: 'Network error. Please check your connection.',
      };
    }
  }

  async getAvailableSlots(
    facilityId: string,
    date: string
  ): Promise<{ success: boolean; data?: AvailableSlot[] }> {
    try {
      const response = await fetch(
        `${API_ENDPOINTS.BOOKINGS.AVAILABLE_SLOTS}?facility_id=${facilityId}&date=${date}`,
        {
          method: 'GET',
          headers: getAuthHeaders(),
        }
      );

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Get available slots error:', error);
      return {
        success: false,
      };
    }
  }

  async updateBookingStatus(
    id: string,
    status: 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed'
  ): Promise<BookingResponse> {
    try {
      const response = await fetch(API_ENDPOINTS.BOOKINGS.UPDATE_STATUS(id), {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status }),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Update booking status error:', error);
      return {
        success: false,
        message: 'Network error. Please check your connection.',
      };
    }
  }
}

export default new BookingService();
