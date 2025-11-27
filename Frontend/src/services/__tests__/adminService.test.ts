import * as adminService from '../adminService';

globalThis.fetch = jest.fn();

describe('adminService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (globalThis.fetch as jest.Mock).mockClear();
  });

  describe('getAllUsers', () => {
    it('should fetch all users successfully', async () => {
      const mockUsers = [
        {
          id: 1,
          name: 'Test User',
          email: 'test@example.com',
          role: 'user',
          phone: '1234567890',
          is_active: true,
          created_at: '2024-01-01',
        },
      ];

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockUsers,
        }),
      });

      const result = await adminService.getAllUsers();

      expect(result).toEqual(mockUsers);
    });

    it('should handle fetch error', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
      });

      await expect(adminService.getAllUsers()).rejects.toThrow('Failed to fetch users');
    });

    it('should handle empty user list', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: [],
        }),
      });

      const result = await adminService.getAllUsers();

      expect(result).toEqual([]);
    });
  });

  describe('deleteUser', () => {
    it('should delete user successfully', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
      });

      await expect(adminService.deleteUser(1)).resolves.not.toThrow();
      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/users/1'),
        expect.objectContaining({
          method: 'DELETE',
        })
      );
    });

    it('should handle delete error', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
      });

      await expect(adminService.deleteUser(999)).rejects.toThrow('Failed to delete user');
    });
  });

  describe('getAllFacilities', () => {
    it('should fetch all facilities successfully', async () => {
      const mockFacilities = [
        {
          id: 1,
          name: 'Basketball Court',
          type: 'Sports',
          description: 'Indoor court',
          capacity: 20,
          location: 'Building A',
          college: 'Test College',
          open_time: '08:00',
          close_time: '22:00',
          image_url: 'test.jpg',
          is_available: true,
          status: 'active',
          features: 'lighting',
          created_at: '2024-01-01',
        },
      ];

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockFacilities,
        }),
      });

      const result = await adminService.getAllFacilities();

      expect(result).toEqual(mockFacilities);
    });

    it('should handle fetch error', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
      });

      await expect(adminService.getAllFacilities()).rejects.toThrow('Failed to fetch facilities');
    });
  });

  describe('createFacility', () => {
    it('should create facility successfully', async () => {
      const facilityData = {
        name: 'New Court',
        type: 'Sports',
        capacity: 20,
      };

      const mockResponse = {
        id: 2,
        ...facilityData,
      };

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockResponse,
        }),
      });

      const result = await adminService.createFacility(facilityData);

      expect(result).toEqual(mockResponse);
    });

    it('should handle validation error', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          message: 'Validation failed',
        }),
      });

      await expect(adminService.createFacility({})).rejects.toThrow();
    });
  });

  describe('updateFacility', () => {
    it('should update facility successfully', async () => {
      const updateData = { capacity: 30 };
      const mockResponse = { id: 1, ...updateData };

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockResponse,
        }),
      });

      const result = await adminService.updateFacility(1, updateData);

      expect(result).toEqual(mockResponse);
    });

    it('should handle update error', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          message: 'Update failed',
        }),
      });

      await expect(adminService.updateFacility(1, {})).rejects.toThrow();
    });
  });

  describe('deleteFacility', () => {
    it('should delete facility successfully', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
      });

      await expect(adminService.deleteFacility(1)).resolves.not.toThrow();
    });

    it('should handle delete error', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
      });

      await expect(adminService.deleteFacility(1)).rejects.toThrow();
    });
  });

  describe('getAllBookings', () => {
    it('should fetch all bookings successfully', async () => {
      const mockBookings = [
        {
          id: 1,
          user_id: 1,
          user_name: 'Test User',
          user_email: 'test@example.com',
          facility_id: 1,
          facility_name: 'Court',
          date: '2024-03-15',
          time_slot: '09:00-10:00',
          status: 'Confirmed',
          notes: 'Test',
          created_at: '2024-01-01',
        },
      ];

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockBookings,
        }),
      });

      const result = await adminService.getAllBookings();

      expect(result).toEqual(mockBookings);
    });

    it('should apply filters', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: [],
        }),
      });

      await adminService.getAllBookings({ status: 'Pending', facility_id: '1' });

      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('status=Pending'),
        expect.any(Object)
      );
    });
  });

  describe('updateBookingStatus', () => {
    it('should update booking status successfully', async () => {
      const mockBooking = {
        id: 1,
        status: 'Confirmed',
      };

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockBooking,
        }),
      });

      const result = await adminService.updateBookingStatus(1, 'Confirmed');

      expect(result.status).toBe('Confirmed');
    });

    it('should handle update error', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          message: 'Update failed',
        }),
      });

      await expect(adminService.updateBookingStatus(1, 'Confirmed')).rejects.toThrow();
    });
  });

  describe('getAllMaintenance', () => {
    it('should fetch all maintenance schedules', async () => {
      const mockMaintenance = [
        {
          id: 1,
          facility_id: 1,
          facility_name: 'Court',
          start_date: '2024-03-15',
          end_date: '2024-03-16',
          description: 'Repair',
          status: 'Scheduled',
          notes: 'Test',
          created_at: '2024-01-01',
        },
      ];

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockMaintenance,
        }),
      });

      const result = await adminService.getAllMaintenance();

      expect(result).toEqual(mockMaintenance);
    });

    it('should apply filters', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: [],
        }),
      });

      await adminService.getAllMaintenance({ facility_id: '1', status: 'Scheduled' });

      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('facility_id=1'),
        expect.any(Object)
      );
    });
  });

  describe('createMaintenance', () => {
    it('should create maintenance schedule', async () => {
      const maintenanceData = {
        facility_id: 1,
        start_date: '2024-03-15',
        end_date: '2024-03-16',
        description: 'Repair',
      };

      const mockResponse = { id: 1, ...maintenanceData };

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockResponse,
        }),
      });

      const result = await adminService.createMaintenance(maintenanceData);

      expect(result).toEqual(mockResponse);
    });
  });

  describe('updateMaintenance', () => {
    it('should update maintenance schedule', async () => {
      const updateData = { status: 'Completed' };
      const mockResponse = { id: 1, ...updateData };

      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockResponse,
        }),
      });

      const result = await adminService.updateMaintenance(1, updateData);

      expect(result).toEqual(mockResponse);
    });
  });

  describe('deleteMaintenance', () => {
    it('should delete maintenance schedule', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
      });

      await expect(adminService.deleteMaintenance(1)).resolves.not.toThrow();
    });
  });

  describe('getDashboardStats', () => {
    it('should fetch dashboard statistics', async () => {
      const mockUsers = [{ id: 1, name: 'User 1', email: 'user1@test.com', role: 'user', phone: '123', is_active: true, created_at: '2024-01-01' }];
      const mockFacilities = [{ id: 1, name: 'Court', type: 'Sports', description: '', capacity: 20, location: '', college: '', open_time: '08:00', close_time: '22:00', image_url: '', is_available: true, status: 'active', features: '', created_at: '2024-01-01' }];
      const mockBookings = [{ id: 1, user_id: 1, user_name: '', user_email: '', facility_id: 1, facility_name: '', date: '2024-03-15', time_slot: '09:00-10:00', status: 'Pending', notes: '', created_at: '2024-01-01' }];

      (globalThis.fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ success: true, data: mockUsers }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ success: true, data: mockFacilities }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ success: true, data: mockBookings }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ success: true, data: mockBookings }),
        });

      const result = await adminService.getDashboardStats();

      expect(result.totalUsers).toBe(1);
      expect(result.totalFacilities).toBe(1);
      expect(result.pendingBookings).toBe(1);
    });

    it('should handle errors gracefully', async () => {
      (globalThis.fetch as jest.Mock).mockRejectedValue(new Error('Network error'));

      const result = await adminService.getDashboardStats();

      expect(result.totalUsers).toBe(0);
      expect(result.totalFacilities).toBe(0);
      expect(result.pendingBookings).toBe(0);
    });
  });
});
