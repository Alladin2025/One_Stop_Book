import { API_ENDPOINTS, getAuthHeaders, setUserData, removeAuthToken } from '../config/api';

export interface User {
  id?: string;
  name: string;
  email: string;
  role?: string;
  avatarUrl?: string;
  avatar_url?: string;
  bio?: string;
  phone?: string;
  address?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    user: User;
    token: string;
  };
}

class AuthService {
  async register(data: RegisterData): Promise<AuthResponse> {
    try {
      const response = await fetch(API_ENDPOINTS.AUTH.REGISTER, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      // Check if the response was not successful
      if (!response.ok) {
        return {
          success: false,
          message: result.error || result.message || 'Registration failed. Please check your input.',
        };
      }

      // Note: Registration doesn't return a token, user needs to login after registration
      return result;
    } catch (error) {
      console.error('Register error:', error);
      return {
        success: false,
        message: 'Network error. Please check your connection.',
      };
    }
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await fetch(API_ENDPOINTS.AUTH.LOGIN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });

      const result = await response.json();

      // Check if the response was not successful
      if (!response.ok) {
        return {
          success: false,
          message: result.error || result.message || 'Login failed. Please check your credentials.',
        };
      }

      // Store token and user data if login was successful
      if (result.data?.token && result.data?.user) {
        const user = result.data.user;
        setUserData(
          result.data.token,
          user.role || 'user',
          user.id?.toString() || '',
          user.name || '',
          user.email || ''
        );
      }

      return result;
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        message: 'Network error. Please check your connection.',
      };
    }
  }

  async getProfile(): Promise<AuthResponse> {
    try {
      const response = await fetch(API_ENDPOINTS.AUTH.PROFILE, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Get profile error:', error);
      return {
        success: false,
        message: 'Network error. Please check your connection.',
      };
    }
  }

  async updateProfile(data: Partial<User>): Promise<AuthResponse> {
    try {
      const response = await fetch(API_ENDPOINTS.AUTH.UPDATE_PROFILE, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Update profile error:', error);
      return {
        success: false,
        message: 'Network error. Please check your connection.',
      };
    }
  }

  logout(): void {
    removeAuthToken();
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('auth_token');
  }
}

export default new AuthService();
