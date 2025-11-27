import calendarService, { CalendarBooking } from '../calendarService';

globalThis.fetch = jest.fn();

describe('calendarService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (globalThis.fetch as jest.Mock).mockClear();
  });

  describe('getCalendarBookings', () => {
    it('should fetch calendar bookings successfully', async () => {
      const mockData = {
        facility_id: 1,
        facility_name: 'Basketball Court',
        start_date: '2024-03-01',
        end_date: '2024-03-31',
        bookings: [
          {
            id: 1,
            date: '2024-03-15',
            time_slot: '09:00 - 10:00',
            status: 'Confirmed' as const,
            user_name: 'Test User',
            is_current_user: false,
          },
        ],
      };

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockData,
        }),
      });

      const result = await calendarService.getCalendarBookings(
        1,
        '2024-03-01',
        '2024-03-31',
        'month'
      );

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockData);
      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('start_date=2024-03-01'),
        expect.any(Object)
      );
    });

    it('should handle day view', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            facility_id: 1,
            facility_name: 'Court',
            bookings: [],
          },
        }),
      });

      const result = await calendarService.getCalendarBookings(
        1,
        '2024-03-15',
        '2024-03-15',
        'day'
      );

      expect(result.success).toBe(true);
      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('view_type=day'),
        expect.any(Object)
      );
    });

    it('should handle week view', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            facility_id: 1,
            facility_name: 'Court',
            bookings: [],
          },
        }),
      });

      const result = await calendarService.getCalendarBookings(
        1,
        '2024-03-11',
        '2024-03-17',
        'week'
      );

      expect(result.success).toBe(true);
    });

    it('should handle API error', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Facility not found',
        }),
      });

      const result = await calendarService.getCalendarBookings(1, '2024-03-01', '2024-03-31');

      expect(result.success).toBe(false);
      expect(result.message).toBeTruthy();
    });

    it('should handle network error', async () => {
      (globalThis.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await calendarService.getCalendarBookings(1, '2024-03-01', '2024-03-31');

      expect(result.success).toBe(false);
      expect(result.message).toContain('Network error');
    });
  });

  describe('getDetailedAvailableSlots', () => {
    it('should fetch available slots successfully', async () => {
      const mockData = {
        facility_id: 1,
        date: '2024-03-15',
        facility_hours: {
          open_time: '08:00',
          close_time: '22:00',
        },
        slots: [
          {
            time_slot: '09:00 - 10:00',
            is_available: true,
            status: 'available' as const,
          },
          {
            time_slot: '10:00 - 11:00',
            is_available: false,
            status: 'booked' as const,
            booking_id: 1,
            booked_by: 'Test User',
          },
        ],
        summary: {
          total_slots: 14,
          available_count: 10,
          booked_count: 3,
          pending_count: 1,
        },
      };

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockData,
        }),
      });

      const result = await calendarService.getDetailedAvailableSlots(1, '2024-03-15');

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockData);
      expect(result.data?.slots.length).toBe(2);
    });

    it('should handle all slots available', async () => {
      const mockData = {
        facility_id: 1,
        date: '2024-03-15',
        facility_hours: {
          open_time: '08:00',
          close_time: '22:00',
        },
        slots: [
          {
            time_slot: '09:00 - 10:00',
            is_available: true,
            status: 'available' as const,
          },
        ],
        summary: {
          total_slots: 14,
          available_count: 14,
          booked_count: 0,
          pending_count: 0,
        },
      };

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockData,
        }),
      });

      const result = await calendarService.getDetailedAvailableSlots(1, '2024-03-15');

      expect(result.success).toBe(true);
      expect(result.data?.summary.available_count).toBe(14);
    });

    it('should handle no slots available', async () => {
      const mockData = {
        facility_id: 1,
        date: '2024-03-15',
        facility_hours: {
          open_time: '08:00',
          close_time: '22:00',
        },
        slots: [],
        summary: {
          total_slots: 14,
          available_count: 0,
          booked_count: 14,
          pending_count: 0,
        },
      };

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockData,
        }),
      });

      const result = await calendarService.getDetailedAvailableSlots(1, '2024-03-15');

      expect(result.success).toBe(true);
      expect(result.data?.summary.available_count).toBe(0);
    });

    it('should handle network error', async () => {
      (globalThis.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await calendarService.getDetailedAvailableSlots(1, '2024-03-15');

      expect(result.success).toBe(false);
      expect(result.message).toContain('Network error');
    });
  });

  describe('getBookingStatistics', () => {
    it('should fetch statistics successfully', async () => {
      const mockStats = {
        total_bookings: 100,
        confirmed_bookings: 60,
        pending_bookings: 20,
        cancelled_bookings: 10,
        completed_bookings: 50,
        peak_hours: ['09:00 - 10:00', '17:00 - 18:00'],
        utilization_rate: 75.5,
      };

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockStats,
        }),
      });

      const result = await calendarService.getBookingStatistics(1);

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockStats);
    });

    it('should fetch statistics with date range', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            total_bookings: 50,
          },
        }),
      });

      await calendarService.getBookingStatistics(1, '2024-03-01', '2024-03-31');

      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('start_date=2024-03-01'),
        expect.any(Object)
      );
    });

    it('should fetch statistics with period', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            total_bookings: 10,
          },
        }),
      });

      await calendarService.getBookingStatistics(1, undefined, undefined, 'week');

      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('period=week'),
        expect.any(Object)
      );
    });

    it('should handle API error', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Failed to fetch statistics',
        }),
      });

      const result = await calendarService.getBookingStatistics(1);

      expect(result.success).toBe(false);
    });

    it('should handle network error', async () => {
      (globalThis.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await calendarService.getBookingStatistics(1);

      expect(result.success).toBe(false);
      expect(result.message).toContain('Network error');
    });
  });

  describe('convertToCalendarEvents', () => {
    it('should convert bookings to calendar events', () => {
      const bookings: CalendarBooking[] = [
        {
          id: 1,
          date: '2024-03-15',
          time_slot: '09:00 - 10:00',
          status: 'Confirmed',
          user_name: 'Test User',
          is_current_user: false,
        },
        {
          id: 2,
          date: '2024-03-15',
          time_slot: '10:00 - 11:00',
          status: 'Pending',
          user_name: 'Another User',
          is_current_user: false,
        },
      ];

      const events = calendarService.convertToCalendarEvents(bookings);

      expect(events).toHaveLength(2);
      expect(events[0]).toHaveProperty('id', '1');
      expect(events[0]).toHaveProperty('start', '2024-03-15T09:00:00');
      expect(events[0]).toHaveProperty('end', '2024-03-15T10:00:00');
      expect(events[1]).toHaveProperty('backgroundColor', '#F59E0B'); // Pending color
    });

    it('should mark current user bookings with blue color', () => {
      const bookings: CalendarBooking[] = [
        {
          id: 1,
          date: '2024-03-15',
          time_slot: '09:00 - 10:00',
          status: 'Confirmed',
          user_name: 'Me',
          is_current_user: true,
        },
      ];

      const events = calendarService.convertToCalendarEvents(bookings);

      expect(events[0].backgroundColor).toBe('#3B82F6');
      expect(events[0].title).toBe('My Booking');
    });

    it('should handle empty bookings array', () => {
      const events = calendarService.convertToCalendarEvents([]);

      expect(events).toHaveLength(0);
    });

    it('should handle null/undefined bookings', () => {
      expect(calendarService.convertToCalendarEvents(null)).toHaveLength(0);
      expect(calendarService.convertToCalendarEvents(undefined)).toHaveLength(0);
    });

    it('should assign correct colors for different statuses', () => {
      const bookings: CalendarBooking[] = [
        {
          id: 1,
          date: '2024-03-15',
          time_slot: '09:00 - 10:00',
          status: 'Pending',
          is_current_user: false,
        },
        {
          id: 2,
          date: '2024-03-15',
          time_slot: '10:00 - 11:00',
          status: 'Confirmed',
          is_current_user: false,
        },
      ];

      const events = calendarService.convertToCalendarEvents(bookings);

      expect(events[0].backgroundColor).toBe('#F59E0B'); // Pending
      expect(events[1].backgroundColor).toBe('#EF4444'); // Confirmed (others)
    });

    it('should include extended props', () => {
      const bookings: CalendarBooking[] = [
        {
          id: 1,
          date: '2024-03-15',
          time_slot: '09:00 - 10:00',
          status: 'Confirmed',
          user_name: 'Test User',
          is_current_user: false,
        },
      ];

      const events = calendarService.convertToCalendarEvents(bookings);

      expect(events[0].extendedProps).toEqual({
        bookingId: 1,
        status: 'Confirmed',
        timeSlot: '09:00 - 10:00',
        userName: 'Test User',
        isCurrentUser: false,
      });
    });
  });
});
