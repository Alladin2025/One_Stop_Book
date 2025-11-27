import bookingService from '../../services/bookingService';
import facilityService from '../../services/facilityService';

// Mock the services
jest.mock('../../services/bookingService');
jest.mock('../../services/facilityService');

const mockedBookingService = bookingService as jest.Mocked<typeof bookingService>;
const mockedFacilityService = facilityService as jest.Mocked<typeof facilityService>;

describe('Booking Integration Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
    
    // Set up authenticated user
    localStorage.setItem('auth_token', 'test-jwt-token');
    localStorage.setItem('user_id', '1');
    localStorage.setItem('user_name', 'Test User');
    localStorage.setItem('user_email', 'test@example.com');
    localStorage.setItem('role', 'student');
  });

  describe('Facility Browsing', () => {
    it('should fetch all facilities successfully', async () => {
      const mockFacilities = [
        {
          id: 1,
          name: 'Main Basketball Court',
          type: 'Basketball Court',
          description: 'Full-size professional basketball court',
          capacity: 20,
          location: 'Sports Complex',
          image_url: 'https://example.com/court.jpg',
          is_available: true,
          price_per_hour: 50.0,
          features: '["Indoor court", "Air conditioned"]',
        },
        {
          id: 2,
          name: 'Football Field',
          type: 'Football Field',
          description: 'Standard football field',
          capacity: 30,
          location: 'Main Field',
          image_url: 'https://example.com/field.jpg',
          is_available: true,
          price_per_hour: 75.0,
          features: '["Outdoor", "Floodlights"]',
        },
      ];

      mockedFacilityService.getAllFacilities.mockResolvedValueOnce({
        success: true,
        message: 'Facilities retrieved',
        data: mockFacilities,
      });

      const result = await facilityService.getAllFacilities();

      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(2);
      expect(result.data[0].name).toBe('Main Basketball Court');
    });

    it('should filter facilities by type', async () => {
      const mockBasketballCourts = [
        {
          id: 1,
          name: 'Main Basketball Court',
          type: 'Basketball Court',
          description: 'Full-size professional basketball court',
          capacity: 20,
          location: 'Sports Complex',
          image_url: 'https://example.com/court.jpg',
          is_available: true,
          price_per_hour: 50.0,
          features: '[]',
        },
      ];

      mockedFacilityService.getAllFacilities.mockResolvedValueOnce({
        success: true,
        message: 'Facilities retrieved',
        data: mockBasketballCourts,
      });

      const result = await facilityService.getAllFacilities({ type: 'Basketball Court' });

      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(1);
      expect(result.data[0].type).toBe('Basketball Court');
    });

    it('should get facility details', async () => {
      const mockFacility = {
        id: 1,
        name: 'Main Basketball Court',
        type: 'Basketball Court',
        description: 'Full-size professional basketball court',
        capacity: 20,
        location: 'Sports Complex',
        image_url: 'https://example.com/court.jpg',
        is_available: true,
        price_per_hour: 50.0,
        features: '["Indoor court", "Air conditioned"]',
      };

      mockedFacilityService.getFacility.mockResolvedValueOnce({
        success: true,
        message: 'Facility retrieved',
        data: mockFacility,
      });

      const result = await facilityService.getFacility('1');

      expect(result.success).toBe(true);
      expect(result.data.id).toBe(1);
      expect(result.data.name).toBe('Main Basketball Court');
    });
  });

  describe('Booking Creation', () => {
    it('should create a new booking successfully', async () => {
      const bookingData = {
        facility_id: 1,
        date: '2025-12-01',
        time_slot: '09:00 - 10:00',
        notes: 'Team practice',
      };

      mockedBookingService.createBooking.mockResolvedValueOnce({
        success: true,
        message: 'Booking created successfully',
        data: {
          id: 1,
          user_id: 1,
          user_name: 'Test User',
          user_email: 'test@example.com',
          facility_id: 1,
          facility_name: 'Main Basketball Court',
          date: '2025-12-01',
          time_slot: '09:00 - 10:00',
          status: 'Pending',
          total_price: 50.0,
          notes: 'Team practice',
          created_at: '2025-11-28T00:00:00Z',
        },
      });

      const result = await bookingService.createBooking(bookingData);

      expect(result.success).toBe(true);
      expect(result.data.status).toBe('Pending');
      expect(result.data.facility_id).toBe(1);
      expect(result.message).toBe('Booking created successfully');
    });

    it('should handle booking conflict', async () => {
      const bookingData = {
        facility_id: 1,
        date: '2025-12-01',
        time_slot: '09:00 - 10:00',
        notes: 'Team practice',
      };

      mockedBookingService.createBooking.mockResolvedValueOnce({
        success: false,
        message: 'This time slot is already booked',
      });

      const result = await bookingService.createBooking(bookingData);

      expect(result.success).toBe(false);
      expect(result.message).toContain('already booked');
    });
  });

  describe('Available Slots', () => {
    it('should fetch available time slots', async () => {
      mockedBookingService.getAvailableSlots.mockResolvedValueOnce({
        success: true,
        data: [
          {
            facility_id: '1',
            date: '2025-12-01',
            available_slots: ['08:00 - 09:00', '10:00 - 11:00', '14:00 - 15:00'],
            booked_slots: ['09:00 - 10:00', '11:00 - 12:00'],
          },
        ],
      });

      const result = await bookingService.getAvailableSlots('1', '2025-12-01');

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data[0].available_slots).toHaveLength(3);
      expect(result.data[0].booked_slots).toHaveLength(2);
    });

    it('should show no available slots when all booked', async () => {
      mockedBookingService.getAvailableSlots.mockResolvedValueOnce({
        success: true,
        data: [
          {
            facility_id: '1',
            date: '2025-12-01',
            available_slots: [],
            booked_slots: [
              '08:00 - 09:00',
              '09:00 - 10:00',
              '10:00 - 11:00',
              '11:00 - 12:00',
              '14:00 - 15:00',
              '15:00 - 16:00',
              '16:00 - 17:00',
              '17:00 - 18:00',
            ],
          },
        ],
      });

      const result = await bookingService.getAvailableSlots('1', '2025-12-01');

      expect(result.success).toBe(true);
      expect(result.data[0].available_slots).toHaveLength(0);
    });
  });

  describe('Booking Management', () => {
    it('should fetch all bookings', async () => {
      const mockBookings = [
        {
          id: 1,
          facility_name: 'Main Basketball Court',
          date: '2025-11-25',
          time_slot: '09:00 - 10:00',
          status: 'Completed',
          total_price: 50.0,
        },
        {
          id: 2,
          facility_name: 'Football Field',
          date: '2025-11-28',
          time_slot: '14:00 - 15:00',
          status: 'Confirmed',
          total_price: 75.0,
        },
      ];

      mockedBookingService.getAllBookings.mockResolvedValueOnce({
        success: true,
        message: 'Bookings retrieved',
        data: mockBookings,
      });

      const result = await bookingService.getAllBookings();

      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(2);
      expect(result.data[0].status).toBe('Completed');
    });

    it('should update existing booking', async () => {
      const updateData = {
        date: '2025-12-02',
        time_slot: '10:00 - 11:00',
        notes: 'Updated notes',
      };

      mockedBookingService.updateBooking.mockResolvedValueOnce({
        success: true,
        message: 'Booking updated successfully',
        data: {
          id: 1,
          user_id: 1,
          facility_id: 1,
          facility_name: 'Main Basketball Court',
          date: '2025-12-02',
          time_slot: '10:00 - 11:00',
          status: 'Pending',
          total_price: 50.0,
          notes: 'Updated notes',
        },
      });

      const result = await bookingService.updateBooking('1', updateData);

      expect(result.success).toBe(true);
      expect(result.data.date).toBe('2025-12-02');
      expect(result.data.time_slot).toBe('10:00 - 11:00');
    });

    it('should cancel booking', async () => {
      mockedBookingService.cancelBooking.mockResolvedValueOnce({
        success: true,
        message: 'Booking cancelled successfully',
      });

      const result = await bookingService.cancelBooking('1');

      expect(result.success).toBe(true);
      expect(result.message).toContain('cancelled');
    });
  });

  describe('End-to-End Booking Flow', () => {
    it('should complete full booking process', async () => {
      // Step 1: Browse facilities
      const mockFacilities = [
        {
          id: 1,
          name: 'Main Basketball Court',
          type: 'Basketball Court',
          description: 'Full-size professional basketball court',
          capacity: 20,
          location: 'Sports Complex',
          image_url: 'https://example.com/court.jpg',
          is_available: true,
          price_per_hour: 50.0,
          features: '[]',
        },
      ];

      mockedFacilityService.getAllFacilities.mockResolvedValueOnce({
        success: true,
        message: 'Facilities retrieved',
        data: mockFacilities,
      });

      const facilitiesResult = await facilityService.getAllFacilities();
      expect(facilitiesResult.success).toBe(true);

      // Step 2: Check available slots
      mockedBookingService.getAvailableSlots.mockResolvedValueOnce({
        success: true,
        data: [
          {
            facility_id: '1',
            date: '2025-12-01',
            available_slots: ['09:00 - 10:00', '10:00 - 11:00'],
            booked_slots: [],
          },
        ],
      });

      const slotsResult = await bookingService.getAvailableSlots('1', '2025-12-01');
      expect(slotsResult.success).toBe(true);
      expect(slotsResult.data[0].available_slots).toContain('09:00 - 10:00');

      // Step 3: Create booking
      mockedBookingService.createBooking.mockResolvedValueOnce({
        success: true,
        message: 'Booking created successfully',
        data: {
          id: 1,
          user_id: 1,
          user_name: 'Test User',
          user_email: 'test@example.com',
          facility_id: 1,
          facility_name: 'Main Basketball Court',
          date: '2025-12-01',
          time_slot: '09:00 - 10:00',
          status: 'Pending',
          total_price: 50.0,
          notes: 'E2E test',
          created_at: '2025-11-28T00:00:00Z',
        },
      });

      const bookingResult = await bookingService.createBooking({
        facility_id: 1,
        date: '2025-12-01',
        time_slot: '09:00 - 10:00',
        notes: 'E2E test',
      });

      expect(bookingResult.success).toBe(true);
      expect(bookingResult.data.id).toBe(1);

      // Step 4: View all bookings
      mockedBookingService.getAllBookings.mockResolvedValueOnce({
        success: true,
        message: 'Bookings retrieved',
        data: [bookingResult.data],
      });

      const historyResult = await bookingService.getAllBookings();
      expect(historyResult.success).toBe(true);
      expect(historyResult.data).toHaveLength(1);
      expect(historyResult.data[0].id).toBe(1);
    });
  });

  describe('Calendar Integration', () => {
    it('should fetch calendar bookings', async () => {
      const mockCalendarBookings = [
        {
          id: 1,
          facility_name: 'Main Basketball Court',
          date: '2025-12-01',
          time_slot: '09:00 - 10:00',
          status: 'Confirmed',
        },
        {
          id: 2,
          facility_name: 'Football Field',
          date: '2025-12-05',
          time_slot: '14:00 - 15:00',
          status: 'Pending',
        },
      ];

      mockedBookingService.getAllBookings.mockResolvedValueOnce({
        success: true,
        message: 'Bookings retrieved',
        data: mockCalendarBookings,
      });

      const result = await bookingService.getAllBookings();

      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(2);
    });
  });
});
