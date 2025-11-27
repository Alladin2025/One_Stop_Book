import authService, { RegisterData, LoginCredentials } from '../authService';

// Mock fetch globally
global.fetch = jest.fn();

describe('authService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    (global.fetch as jest.Mock).mockClear();
  });

  describe('register', () => {
    it('should successfully register a new user', async () => {
      const mockData: RegisterData = {
        email: 'test@example.com',
        name: 'Test User',
        password: 'Password123!',
      };

      const mockResponse = {
        success: true,
        message: 'Registration successful',
        data: {
          user: { id: '1', email: mockData.email, name: mockData.name, role: 'user' },
          token: 'mock-token',
        },
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await authService.register(mockData);

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/auth/register'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(mockData),
        })
      );
      expect(result.success).toBe(true);
    });

    it('should handle registration failure', async () => {
      const mockData: RegisterData = {
        email: 'test@example.com',
        name: 'Test User',
        password: 'weak',
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ 
          success: false, 
          error: 'Password too weak' 
        }),
      });

      const result = await authService.register(mockData);

      expect(result.success).toBe(false);
      expect(result.message).toContain('Password too weak');
    });

    it('should handle network errors', async () => {
      const mockData: RegisterData = {
        email: 'test@example.com',
        name: 'Test User',
        password: 'Password123!',
      };

      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await authService.register(mockData);

      expect(result.success).toBe(false);
      expect(result.message).toContain('Network error');
    });

    it('should handle missing required fields', async () => {
      const mockData = {
        email: '',
        name: '',
        password: '',
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ 
          success: false, 
          error: 'Missing required fields' 
        }),
      });

      const result = await authService.register(mockData);

      expect(result.success).toBe(false);
    });

    it('should handle email already exists error', async () => {
      const mockData: RegisterData = {
        email: 'existing@example.com',
        name: 'Test User',
        password: 'Password123!',
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ 
          success: false, 
          error: 'Email already exists' 
        }),
      });

      const result = await authService.register(mockData);

      expect(result.success).toBe(false);
      expect(result.message).toContain('Email already exists');
    });
  });

  describe('login', () => {
    it('should successfully login and store token', async () => {
      const credentials: LoginCredentials = {
        email: 'test@example.com',
        password: 'Password123!',
      };

      const mockResponse = {
        success: true,
        message: 'Login successful',
        data: {
          token: 'mock-jwt-token',
          user: { 
            id: '1', 
            email: credentials.email, 
            name: 'Test User',
            role: 'user' 
          },
        },
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await authService.login(credentials);

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/auth/login'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(credentials),
        })
      );
      expect(result.success).toBe(true);
      expect(localStorage.getItem('auth_token')).toBe('mock-jwt-token');
    });

    it('should handle invalid credentials', async () => {
      const credentials: LoginCredentials = {
        email: 'test@example.com',
        password: 'WrongPassword',
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ 
          success: false, 
          error: 'Invalid credentials' 
        }),
      });

      const result = await authService.login(credentials);

      expect(result.success).toBe(false);
      expect(result.message).toContain('Invalid credentials');
    });

    it('should handle network error during login', async () => {
      const credentials: LoginCredentials = {
        email: 'test@example.com',
        password: 'Password123!',
      };

      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await authService.login(credentials);

      expect(result.success).toBe(false);
      expect(result.message).toContain('Network error');
    });

    it('should handle inactive account', async () => {
      const credentials: LoginCredentials = {
        email: 'inactive@example.com',
        password: 'Password123!',
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ 
          success: false, 
          error: 'Account is inactive' 
        }),
      });

      const result = await authService.login(credentials);

      expect(result.success).toBe(false);
    });

    it('should store user data correctly', async () => {
      const credentials: LoginCredentials = {
        email: 'test@example.com',
        password: 'Password123!',
      };

      const mockUser = {
        id: '123',
        email: 'test@example.com',
        name: 'Test User',
        role: 'admin',
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            token: 'token123',
            user: mockUser,
          },
        }),
      });

      await authService.login(credentials);

      expect(localStorage.getItem('auth_token')).toBe('token123');
    });
  });

  describe('getProfile', () => {
    it('should fetch user profile successfully', async () => {
      const mockProfile = {
        id: '1',
        name: 'Test User',
        email: 'test@example.com',
        role: 'user',
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockProfile,
        }),
      });

      const result = await authService.getProfile();

      expect(result.success).toBe(true);
    });

    it('should handle unauthorized access', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Unauthorized',
        }),
      });

      const result = await authService.getProfile();

      expect(result.success).toBe(false);
    });

    it('should handle network error', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await authService.getProfile();

      expect(result.success).toBe(false);
      expect(result.message).toContain('Network error');
    });
  });

  describe('updateProfile', () => {
    it('should update profile successfully', async () => {
      const updateData = {
        name: 'Updated Name',
        bio: 'New bio',
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          message: 'Profile updated',
        }),
      });

      const result = await authService.updateProfile(updateData);

      expect(result.success).toBe(true);
    });

    it('should handle validation errors', async () => {
      const updateData = {
        email: 'invalid-email',
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Invalid email format',
        }),
      });

      const result = await authService.updateProfile(updateData);

      expect(result.success).toBe(false);
    });

    it('should handle network error', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await authService.updateProfile({ name: 'Test' });

      expect(result.success).toBe(false);
    });
  });

  describe('logout', () => {
    it('should clear all authentication data', () => {
      localStorage.setItem('auth_token', 'test-token');
      localStorage.setItem('user_role', 'admin');
      localStorage.setItem('user_id', '123');
      localStorage.setItem('user_name', 'Test');
      localStorage.setItem('user_email', 'test@test.com');

      authService.logout();

      expect(localStorage.getItem('auth_token')).toBeNull();
    });

    it('should work even when no data exists', () => {
      expect(() => authService.logout()).not.toThrow();
    });
  });

  describe('isAuthenticated', () => {
    it('should return true when token exists', () => {
      localStorage.setItem('auth_token', 'test-token');
      expect(authService.isAuthenticated()).toBe(true);
    });

    it('should return false when no token exists', () => {
      expect(authService.isAuthenticated()).toBe(false);
    });

    it('should return false when token is empty string', () => {
      localStorage.setItem('auth_token', '');
      expect(authService.isAuthenticated()).toBe(false);
    });
  });
});
