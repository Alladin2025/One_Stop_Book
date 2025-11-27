import { API_ENDPOINTS, getAuthHeaders } from '../config/api';

export interface Facility {
  id: string;
  name: string;
  type: string;
  description: string;
  capacity: number;
  location: string;
  college: string;
  open_time: string;
  close_time: string;
  is_available: boolean;
  status: string;
  features?: string[];
  image_url?: string;
  created_at?: string;
  updated_at?: string;
}

export interface FacilityResponse {
  success: boolean;
  message: string;
  data?: Facility | Facility[];
}

export interface TimeSlot {
  start_time: string;
  end_time: string;
  is_available: boolean;
}

class FacilityService {
  async getAllFacilities(filters?: {
    type?: string;
    available?: boolean;
  }): Promise<FacilityResponse> {
    try {
      let url = API_ENDPOINTS.FACILITIES.LIST;
      
      if (filters) {
        const params = new URLSearchParams();
        if (filters.type) params.append('type', filters.type);
        if (filters.available !== undefined) params.append('available', String(filters.available));
        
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
      console.error('Get facilities error:', error);
      return {
        success: false,
        message: 'Network error. Please check your connection.',
      };
    }
  }

  async getFacility(id: string): Promise<FacilityResponse> {
    try {
      const response = await fetch(API_ENDPOINTS.FACILITIES.GET(id), {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Get facility error:', error);
      return {
        success: false,
        message: 'Network error. Please check your connection.',
      };
    }
  }

  async createFacility(data: Partial<Facility>): Promise<FacilityResponse> {
    try {
      const response = await fetch(API_ENDPOINTS.FACILITIES.CREATE, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Create facility error:', error);
      return {
        success: false,
        message: 'Network error. Please check your connection.',
      };
    }
  }

  async updateFacility(id: string, data: Partial<Facility>): Promise<FacilityResponse> {
    try {
      const response = await fetch(API_ENDPOINTS.FACILITIES.UPDATE(id), {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Update facility error:', error);
      return {
        success: false,
        message: 'Network error. Please check your connection.',
      };
    }
  }

  async deleteFacility(id: string): Promise<FacilityResponse> {
    try {
      const response = await fetch(API_ENDPOINTS.FACILITIES.DELETE(id), {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Delete facility error:', error);
      return {
        success: false,
        message: 'Network error. Please check your connection.',
      };
    }
  }

  async getTimeSlots(facilityId: string, date: string): Promise<{ success: boolean; data?: TimeSlot[] }> {
    try {
      const response = await fetch(
        `${API_ENDPOINTS.FACILITIES.TIME_SLOTS(facilityId)}?date=${date}`,
        {
          method: 'GET',
          headers: getAuthHeaders(),
        }
      );

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Get time slots error:', error);
      return {
        success: false,
      };
    }
  }
}

const facilityServiceInstance = new FacilityService();
export default facilityServiceInstance;
