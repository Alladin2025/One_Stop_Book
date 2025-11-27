import facilityService, { Facility } from '../facilityService';

globalThis.fetch = jest.fn();

describe('facilityService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (globalThis.fetch as jest.Mock).mockClear();
  });

  describe('getAllFacilities', () => {
    it('should fetch all facilities successfully', async () => {
      const mockFacilities: Facility[] = [
        {
          id: '1',
          name: 'Basketball Court',
          type: 'Sports',
          description: 'Indoor basketball court',
          capacity: 20,
          location: 'Building A',
          college: 'Test College',
          open_time: '08:00',
          close_time: '22:00',
          is_available: true,
          status: 'active',
        },
      ];

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockFacilities,
        }),
      });

      const result = await facilityService.getAllFacilities();

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockFacilities);
    });

    it('should filter facilities by type', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: [],
        }),
      });

      await facilityService.getAllFacilities({ type: 'Sports' });

      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('type=Sports'),
        expect.any(Object)
      );
    });

    it('should filter by availability', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: [],
        }),
      });

      await facilityService.getAllFacilities({ available: true });

      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('available=true'),
        expect.any(Object)
      );
    });

    it('should handle empty results', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: [],
        }),
      });

      const result = await facilityService.getAllFacilities();

      expect(result.success).toBe(true);
      expect(Array.isArray(result.data)).toBe(true);
    });

    it('should handle network error', async () => {
      (globalThis.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await facilityService.getAllFacilities();

      expect(result.success).toBe(false);
      expect(result.message).toContain('Network error');
    });
  });

  describe('getFacility', () => {
    it('should fetch single facility successfully', async () => {
      const mockFacility: Facility = {
        id: '1',
        name: 'Basketball Court',
        type: 'Sports',
        description: 'Indoor basketball court',
        capacity: 20,
        location: 'Building A',
        college: 'Test College',
        open_time: '08:00',
        close_time: '22:00',
        is_available: true,
        status: 'active',
      };

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockFacility,
        }),
      });

      const result = await facilityService.getFacility('1');

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockFacility);
    });

    it('should handle facility not found', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Facility not found',
        }),
      });

      const result = await facilityService.getFacility('999');

      expect(result.success).toBe(false);
    });

    it('should handle network error', async () => {
      (globalThis.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await facilityService.getFacility('1');

      expect(result.success).toBe(false);
    });
  });

  describe('createFacility', () => {
    it('should create facility successfully', async () => {
      const facilityData: Partial<Facility> = {
        name: 'New Court',
        type: 'Sports',
        description: 'New basketball court',
        capacity: 20,
        location: 'Building B',
        college: 'Test College',
        open_time: '08:00',
        close_time: '22:00',
      };

      const mockResponse = {
        id: '2',
        ...facilityData,
        is_available: true,
        status: 'active',
      };

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          message: 'Facility created',
          data: mockResponse,
        }),
      });

      const result = await facilityService.createFacility(facilityData);

      expect(result.success).toBe(true);
      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/facilities'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(facilityData),
        })
      );
    });

    it('should handle validation errors', async () => {
      const facilityData: Partial<Facility> = {
        name: '',
        capacity: -1,
      };

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Validation failed',
        }),
      });

      const result = await facilityService.createFacility(facilityData);

      expect(result.success).toBe(false);
    });

    it('should handle duplicate facility name', async () => {
      const facilityData: Partial<Facility> = {
        name: 'Existing Court',
      };

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Facility already exists',
        }),
      });

      const result = await facilityService.createFacility(facilityData);

      expect(result.success).toBe(false);
    });

    it('should handle network error', async () => {
      (globalThis.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await facilityService.createFacility({});

      expect(result.success).toBe(false);
    });
  });

  describe('updateFacility', () => {
    it('should update facility successfully', async () => {
      const updateData: Partial<Facility> = {
        capacity: 30,
        description: 'Updated description',
      };

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          message: 'Facility updated',
        }),
      });

      const result = await facilityService.updateFacility('1', updateData);

      expect(result.success).toBe(true);
      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/facilities/1'),
        expect.objectContaining({
          method: 'PUT',
          body: JSON.stringify(updateData),
        })
      );
    });

    it('should handle partial updates', async () => {
      const updateData: Partial<Facility> = {
        is_available: false,
      };

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          message: 'Facility updated',
        }),
      });

      const result = await facilityService.updateFacility('1', updateData);

      expect(result.success).toBe(true);
    });

    it('should handle facility not found', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Facility not found',
        }),
      });

      const result = await facilityService.updateFacility('999', {});

      expect(result.success).toBe(false);
    });

    it('should handle validation errors', async () => {
      const updateData: Partial<Facility> = {
        capacity: -10,
      };

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Invalid capacity',
        }),
      });

      const result = await facilityService.updateFacility('1', updateData);

      expect(result.success).toBe(false);
    });

    it('should handle network error', async () => {
      (globalThis.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await facilityService.updateFacility('1', {});

      expect(result.success).toBe(false);
    });
  });

  describe('deleteFacility', () => {
    it('should delete facility successfully', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          message: 'Facility deleted',
        }),
      });

      const result = await facilityService.deleteFacility('1');

      expect(result.success).toBe(true);
      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/facilities/1'),
        expect.objectContaining({
          method: 'DELETE',
        })
      );
    });

    it('should handle facility not found', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Facility not found',
        }),
      });

      const result = await facilityService.deleteFacility('999');

      expect(result.success).toBe(false);
    });

    it('should handle facility with active bookings', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Cannot delete facility with active bookings',
        }),
      });

      const result = await facilityService.deleteFacility('1');

      expect(result.success).toBe(false);
    });

    it('should handle network error', async () => {
      (globalThis.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await facilityService.deleteFacility('1');

      expect(result.success).toBe(false);
    });
  });

  describe('getTimeSlots', () => {
    it('should fetch time slots successfully', async () => {
      const mockSlots = [
        { start_time: '08:00', end_time: '09:00', is_available: true },
        { start_time: '09:00', end_time: '10:00', is_available: false },
        { start_time: '10:00', end_time: '11:00', is_available: true },
      ];

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockSlots,
        }),
      });

      const result = await facilityService.getTimeSlots('1', '2024-03-15');

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockSlots);
      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('date=2024-03-15'),
        expect.any(Object)
      );
    });

    it('should handle all slots available', async () => {
      const mockSlots = [
        { start_time: '08:00', end_time: '09:00', is_available: true },
        { start_time: '09:00', end_time: '10:00', is_available: true },
      ];

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockSlots,
        }),
      });

      const result = await facilityService.getTimeSlots('1', '2024-03-15');

      expect(result.success).toBe(true);
      expect(result.data?.every(slot => slot.is_available)).toBe(true);
    });

    it('should handle all slots booked', async () => {
      const mockSlots = [
        { start_time: '08:00', end_time: '09:00', is_available: false },
        { start_time: '09:00', end_time: '10:00', is_available: false },
      ];

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockSlots,
        }),
      });

      const result = await facilityService.getTimeSlots('1', '2024-03-15');

      expect(result.success).toBe(true);
      expect(result.data?.every(slot => !slot.is_available)).toBe(true);
    });

    it('should handle invalid facility ID', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Facility not found',
        }),
      });

      const result = await facilityService.getTimeSlots('999', '2024-03-15');

      expect(result.success).toBe(false);
    });

    it('should handle invalid date format', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Invalid date format',
        }),
      });

      const result = await facilityService.getTimeSlots('1', 'invalid-date');

      expect(result.success).toBe(false);
    });

    it('should handle past dates', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Cannot get slots for past dates',
        }),
      });

      const result = await facilityService.getTimeSlots('1', '2020-01-01');

      expect(result.success).toBe(false);
    });

    it('should handle network error', async () => {
      (globalThis.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await facilityService.getTimeSlots('1', '2024-03-15');

      expect(result.success).toBe(false);
    });
  });
});
