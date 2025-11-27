import bookingService, { CreateBookingData } from '../bookingService';

globalThis.fetch = jest.fn();

describe('bookingService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (globalThis.fetch as jest.Mock).mockClear();
  });

  describe('getAllBookings', () => {
    it('should fetch all bookings successfully', async () => {
      const mockBookings = [
        {
          id: 1,
          user_id: 1,
          facility_id: 1,
          date: '2024-03-15',
          time_slot: '09:00-10:00',
          status: 'Confirmed' as const,
        },
      ];

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockBookings,
        }),
      });

      const result = await bookingService.getAllBookings();

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockBookings);
    });

    it('should apply status filter', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: [],
        }),
      });

      await bookingService.getAllBookings({ status: 'Pending' });

      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('status=Pending'),
        expect.any(Object)
      );
    });

    it('should apply facility filter', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: [],
        }),
      });

      await bookingService.getAllBookings({ facility_id: '5' });

      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('facility_id=5'),
        expect.any(Object)
      );
    });

    it('should handle network error', async () => {
      (globalThis.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await bookingService.getAllBookings();

      expect(result.success).toBe(false);
      expect(result.message).toContain('Network error');
    });

    it('should handle empty results', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: [],
        }),
      });

      const result = await bookingService.getAllBookings();

      expect(result.success).toBe(true);
      expect(Array.isArray(result.data)).toBe(true);
    });
  });

  describe('getBooking', () => {
    it('should fetch single booking successfully', async () => {
      const mockBooking = {
        id: 1,
        user_id: 1,
        facility_id: 1,
        date: '2024-03-15',
        time_slot: '09:00-10:00',
        status: 'Confirmed' as const,
      };

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockBooking,
        }),
      });

      const result = await bookingService.getBooking('1');

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockBooking);
    });

    it('should handle booking not found', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Booking not found',
        }),
      });

      const result = await bookingService.getBooking('999');

      expect(result.success).toBe(false);
    });

    it('should handle network error', async () => {
      (globalThis.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await bookingService.getBooking('1');

      expect(result.success).toBe(false);
    });
  });

  describe('createBooking', () => {
    it('should create booking successfully', async () => {
      const bookingData: CreateBookingData = {
        facility_id: 1,
        date: '2024-03-15',
        time_slot: '09:00-10:00',
        notes: 'Test booking',
      };

      const mockResponse = {
        id: 1,
        ...bookingData,
        status: 'Pending' as const,
        user_id: 1,
      };

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          message: 'Booking created',
          data: mockResponse,
        }),
      });

      const result = await bookingService.createBooking(bookingData);

      expect(result.success).toBe(true);
      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/bookings'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(bookingData),
        })
      );
    });

    it('should handle facility unavailable', async () => {
      const bookingData: CreateBookingData = {
        facility_id: 1,
        date: '2024-03-15',
        time_slot: '09:00-10:00',
      };

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Facility not available',
        }),
      });

      const result = await bookingService.createBooking(bookingData);

      expect(result.success).toBe(false);
    });

    it('should handle time slot conflict', async () => {
      const bookingData: CreateBookingData = {
        facility_id: 1,
        date: '2024-03-15',
        time_slot: '09:00-10:00',
      };

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Time slot already booked',
        }),
      });

      const result = await bookingService.createBooking(bookingData);

      expect(result.success).toBe(false);
      expect(result.message).toContain('Time slot');
    });

    it('should handle validation errors', async () => {
      const bookingData: CreateBookingData = {
        facility_id: 0,
        date: 'invalid-date',
        time_slot: '',
      };

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Validation failed',
        }),
      });

      const result = await bookingService.createBooking(bookingData);

      expect(result.success).toBe(false);
    });

    it('should handle network error', async () => {
      const bookingData: CreateBookingData = {
        facility_id: 1,
        date: '2024-03-15',
        time_slot: '09:00-10:00',
      };

      (globalThis.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await bookingService.createBooking(bookingData);

      expect(result.success).toBe(false);
    });
  });

  describe('updateBooking', () => {
    it('should update booking successfully', async () => {
      const updateData = {
        notes: 'Updated notes',
        time_slot: '10:00-11:00',
      };

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          message: 'Booking updated',
        }),
      });

      const result = await bookingService.updateBooking('1', updateData);

      expect(result.success).toBe(true);
    });

    it('should handle unauthorized update', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Unauthorized',
        }),
      });

      const result = await bookingService.updateBooking('1', { notes: 'Test' });

      expect(result.success).toBe(false);
    });

    it('should handle network error', async () => {
      (globalThis.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await bookingService.updateBooking('1', {});

      expect(result.success).toBe(false);
    });
  });

  describe('cancelBooking', () => {
    it('should cancel booking successfully', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          message: 'Booking cancelled',
        }),
      });

      const result = await bookingService.cancelBooking('1');

      expect(result.success).toBe(true);
      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/bookings/1'),
        expect.objectContaining({
          method: 'DELETE',
        })
      );
    });

    it('should handle already cancelled booking', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Booking already cancelled',
        }),
      });

      const result = await bookingService.cancelBooking('1');

      expect(result.success).toBe(false);
    });

    it('should handle network error', async () => {
      (globalThis.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await bookingService.cancelBooking('1');

      expect(result.success).toBe(false);
    });
  });

  describe('getBookingHistory', () => {
    it('should fetch booking history successfully', async () => {
      const mockHistory = [
        {
          id: 1,
          user_id: 1,
          facility_id: 1,
          date: '2024-03-15',
          time_slot: '09:00-10:00',
          status: 'Completed' as const,
        },
      ];

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockHistory,
        }),
      });

      const result = await bookingService.getBookingHistory();

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockHistory);
    });

    it('should handle empty history', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: [],
        }),
      });

      const result = await bookingService.getBookingHistory();

      expect(result.success).toBe(true);
      expect(Array.isArray(result.data)).toBe(true);
    });

    it('should handle network error', async () => {
      (globalThis.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await bookingService.getBookingHistory();

      expect(result.success).toBe(false);
    });
  });

  describe('getAvailableSlots', () => {
    it('should fetch available slots successfully', async () => {
      const mockSlots = [
        { start_time: '09:00', end_time: '10:00', is_available: true },
        { start_time: '10:00', end_time: '11:00', is_available: false },
      ];

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockSlots,
        }),
      });

      const result = await bookingService.getAvailableSlots('1', '2024-03-15');

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockSlots);
    });

    it('should handle invalid facility ID', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Facility not found',
        }),
      });

      const result = await bookingService.getAvailableSlots('999', '2024-03-15');

      expect(result.success).toBe(false);
    });

    it('should handle network error', async () => {
      (globalThis.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await bookingService.getAvailableSlots('1', '2024-03-15');

      expect(result.success).toBe(false);
    });
  });

  describe('updateBookingStatus', () => {
    it('should update status to Confirmed', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          message: 'Status updated',
        }),
      });

      const result = await bookingService.updateBookingStatus('1', 'Confirmed');

      expect(result.success).toBe(true);
      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/bookings/1/status'),
        expect.objectContaining({
          method: 'PATCH',
          body: JSON.stringify({ status: 'Confirmed' }),
        })
      );
    });

    it('should update status to Completed', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          message: 'Status updated',
        }),
      });

      const result = await bookingService.updateBookingStatus('1', 'Completed');

      expect(result.success).toBe(true);
    });

    it('should update status to Cancelled', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          message: 'Status updated',
        }),
      });

      const result = await bookingService.updateBookingStatus('1', 'Cancelled');

      expect(result.success).toBe(true);
    });

    it('should handle unauthorized status update', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Unauthorized',
        }),
      });

      const result = await bookingService.updateBookingStatus('1', 'Confirmed');

      expect(result.success).toBe(false);
    });

    it('should handle network error', async () => {
      (globalThis.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await bookingService.updateBookingStatus('1', 'Confirmed');

      expect(result.success).toBe(false);
    });
  });
});
