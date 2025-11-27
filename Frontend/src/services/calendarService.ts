import { API_ENDPOINTS, getAuthHeaders } from '../config/api';

// TypeScript Interfaces
export interface CalendarBooking {
  id: number;
  date: string;
  time_slot: string;
  status: 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed';
  user_name?: string;
  is_current_user: boolean;
}

export interface AvailableSlotDetail {
  time_slot: string;
  is_available: boolean;
  status: 'available' | 'booked' | 'pending';
  booking_id?: number;
  booked_by?: string;
}

export interface CalendarBookingsResponse {
  facility_id: number;
  facility_name: string;
  start_date: string;
  end_date: string;
  view_type?: string;
  bookings: CalendarBooking[];
}

export interface BookingStatistics {
  total_bookings: number;
  confirmed_bookings: number;
  pending_bookings: number;
  cancelled_bookings: number;
  completed_bookings: number;
  peak_hours: string[];
  utilization_rate: number;
}

export interface SlotSummary {
  total_slots: number;
  available_count: number;
  booked_count: number;
  pending_count: number;
}

export interface AvailableSlotsResponse {
  facility_id: number;
  date: string;
  facility_hours: {
    open_time: string;
    close_time: string;
  };
  slots: AvailableSlotDetail[];
  summary: SlotSummary;
}

class CalendarService {
  /**
   * Get bookings for calendar display within a date range
   * @param facilityId - Facility ID
   * @param startDate - Start date (YYYY-MM-DD)
   * @param endDate - End date (YYYY-MM-DD)
   * @param viewType - View type (day|week|month)
   */
  async getCalendarBookings(
    facilityId: number,
    startDate: string,
    endDate: string,
    viewType?: 'day' | 'week' | 'month'
  ): Promise<{ success: boolean; data?: CalendarBookingsResponse; message?: string }> {
    try {
      const params = new URLSearchParams({
        facility_id: facilityId.toString(),
        start_date: startDate,
        end_date: endDate,
      });

      if (viewType) {
        params.append('view_type', viewType);
      }

      const response = await fetch(
        `${API_ENDPOINTS.BOOKINGS.CALENDAR}?${params.toString()}`,
        {
          method: 'GET',
          headers: getAuthHeaders(),
        }
      );

      const result = await response.json();
      
      if (response.ok && result.success) {
        return {
          success: true,
          data: result.data,
        };
      }

      return {
        success: false,
        message: result.message || 'Failed to fetch calendar bookings',
      };
    } catch (error) {
      console.error('Get calendar bookings error:', error);
      return {
        success: false,
        message: 'Network error. Please try again.',
      };
    }
  }

  /**
   * Get detailed available slots for a specific date
   * @param facilityId - Facility ID
   * @param date - Date (YYYY-MM-DD)
   */
  async getDetailedAvailableSlots(
    facilityId: number,
    date: string
  ): Promise<{ success: boolean; data?: AvailableSlotsResponse; message?: string }> {
    try {
      const params = new URLSearchParams({
        facility_id: facilityId.toString(),
        date: date,
      });

      const response = await fetch(
        `${API_ENDPOINTS.BOOKINGS.AVAILABLE_SLOTS_DETAILED}?${params.toString()}`,
        {
          method: 'GET',
          headers: getAuthHeaders(),
        }
      );

      const result = await response.json();
      
      if (response.ok && result.success) {
        return {
          success: true,
          data: result.data,
        };
      }

      return {
        success: false,
        message: result.message || 'Failed to fetch available slots',
      };
    } catch (error) {
      console.error('Get detailed available slots error:', error);
      return {
        success: false,
        message: 'Network error. Please try again.',
      };
    }
  }

  /**
   * Get booking statistics for a facility and time period
   * @param facilityId - Facility ID
   * @param startDate - Start date (YYYY-MM-DD) - optional
   * @param endDate - End date (YYYY-MM-DD) - optional
   * @param period - Period type (day|week|month)
   */
  async getBookingStatistics(
    facilityId: number,
    startDate?: string,
    endDate?: string,
    period?: 'day' | 'week' | 'month'
  ): Promise<{ success: boolean; data?: BookingStatistics; message?: string }> {
    try {
      const params = new URLSearchParams({
        facility_id: facilityId.toString(),
      });

      if (startDate) {
        params.append('start_date', startDate);
      }

      if (endDate) {
        params.append('end_date', endDate);
      }

      if (period) {
        params.append('period', period);
      }

      const response = await fetch(
        `${API_ENDPOINTS.BOOKINGS.STATISTICS}?${params.toString()}`,
        {
          method: 'GET',
          headers: getAuthHeaders(),
        }
      );

      const result = await response.json();
      
      if (response.ok && result.success) {
        return {
          success: true,
          data: result.data,
        };
      }

      return {
        success: false,
        message: result.message || 'Failed to fetch statistics',
      };
    } catch (error) {
      console.error('Get booking statistics error:', error);
      return {
        success: false,
        message: 'Network error. Please try again.',
      };
    }
  }

  /**
   * Convert booking data to FullCalendar event format
   * @param bookings - Array of calendar bookings
   */
  convertToCalendarEvents(bookings: CalendarBooking[] | null | undefined): any[] {
    if (!bookings || !Array.isArray(bookings)) {
      return [];
    }
    
    return bookings.map((booking) => {
      const [startTime, endTime] = booking.time_slot.split(' - ');
      const startDateTime = `${booking.date}T${startTime}:00`;
      const endDateTime = `${booking.date}T${endTime}:00`;

      // Determine color based on status
      let backgroundColor = '#EF4444'; // red for booked
      let borderColor = '#DC2626';

      if (booking.status === 'Pending') {
        backgroundColor = '#F59E0B'; // yellow
        borderColor = '#D97706';
      } else if (booking.is_current_user) {
        backgroundColor = '#3B82F6'; // blue for user's own bookings
        borderColor = '#2563EB';
      }

      return {
        id: booking.id.toString(),
        title: booking.is_current_user ? 'My Booking' : 'Booked',
        start: startDateTime,
        end: endDateTime,
        backgroundColor,
        borderColor,
        extendedProps: {
          bookingId: booking.id,
          status: booking.status,
          timeSlot: booking.time_slot,
          userName: booking.user_name,
          isCurrentUser: booking.is_current_user,
        },
      };
    });
  }
}

export default new CalendarService();
