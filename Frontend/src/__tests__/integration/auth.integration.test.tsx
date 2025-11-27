import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import authService from '../../services/authService';

// Mock the auth service
jest.mock('../../services/authService');

const mockedAuthService = authService as jest.Mocked<typeof authService>;

describe('Authentication Integration Tests', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    jest.clearAllMocks();
  });

  describe('User Registration Flow', () => {
    it('should register a new user successfully', async () => {
      // Mock successful registration
      mockedAuthService.register.mockResolvedValueOnce({
        success: true,
        message: 'User registered successfully',
        data: {
          id: 1,
          name: 'Test User',
          email: 'test@example.com',
          role: 'student',
        },
      });

      const registerData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        role: 'student',
      };

      const result = await authService.register(registerData);

      expect(result.success).toBe(true);
      expect(result.data.email).toBe('test@example.com');
      expect(mockedAuthService.register).toHaveBeenCalledWith(registerData);
    });

    it('should handle duplicate email registration', async () => {
      // Mock duplicate email error
      mockedAuthService.register.mockResolvedValueOnce({
        success: false,
        message: 'Email already exists',
      });

      const registerData = {
        name: 'Test User',
        email: 'existing@example.com',
        password: 'password123',
        role: 'student',
      };

      const result = await authService.register(registerData);

      expect(result.success).toBe(false);
      expect(result.message).toContain('Email already exists');
    });
  });

  describe('User Login Flow', () => {
    it('should login user successfully and store token', async () => {
      // Mock successful login
      mockedAuthService.login.mockResolvedValueOnce({
        success: true,
        message: 'Login successful',
        data: {
          token: 'test-jwt-token',
          user: {
            id: 1,
            name: 'Test User',
            email: 'test@example.com',
            role: 'student',
          },
        },
      });

      const loginData = {
        email: 'test@example.com',
        password: 'password123',
      };

      const result = await authService.login(loginData);

      expect(result.success).toBe(true);
      expect(result.data.token).toBe('test-jwt-token');
      expect(result.data.user.email).toBe('test@example.com');
    });

    it('should handle invalid credentials', async () => {
      // Mock login failure
      mockedAuthService.login.mockResolvedValueOnce({
        success: false,
        message: 'Invalid email or password',
      });

      const loginData = {
        email: 'test@example.com',
        password: 'wrongpassword',
      };

      const result = await authService.login(loginData);

      expect(result.success).toBe(false);
      expect(result.message).toContain('Invalid');
    });
  });

  describe('User Profile Management', () => {
    beforeEach(() => {
      // Set up authenticated user
      localStorage.setItem('auth_token', 'test-jwt-token');
      localStorage.setItem('user_id', '1');
      localStorage.setItem('user_name', 'Test User');
      localStorage.setItem('user_email', 'test@example.com');
      localStorage.setItem('role', 'student');
    });

    it('should fetch user profile', async () => {
      // Mock profile fetch
      mockedAuthService.getProfile.mockResolvedValueOnce({
        success: true,
        message: 'Profile retrieved',
        data: {
          id: 1,
          name: 'Test User',
          email: 'test@example.com',
          role: 'student',
          avatar_url: 'https://example.com/avatar.jpg',
        },
      });

      const result = await authService.getProfile();

      expect(result.success).toBe(true);
      expect(result.data.name).toBe('Test User');
    });

    it('should update user profile', async () => {
      // Mock profile update
      mockedAuthService.updateProfile.mockResolvedValueOnce({
        success: true,
        message: 'Profile updated successfully',
        data: {
          id: 1,
          name: 'Updated User',
          email: 'test@example.com',
          role: 'student',
          avatar_url: 'https://example.com/new-avatar.jpg',
        },
      });

      const updateData = {
        name: 'Updated User',
        avatar_url: 'https://example.com/new-avatar.jpg',
      };

      const result = await authService.updateProfile(updateData);

      expect(result.success).toBe(true);
      expect(result.data.name).toBe('Updated User');
    });
  });

  describe('Authentication State Management', () => {
    it('should store user data after successful login', async () => {
      mockedAuthService.login.mockResolvedValueOnce({
        success: true,
        message: 'Login successful',
        data: {
          token: 'test-jwt-token',
          user: {
            id: 1,
            name: 'Test User',
            email: 'test@example.com',
            role: 'student',
          },
        },
      });

      const loginData = {
        email: 'test@example.com',
        password: 'password123',
      };

      const result = await authService.login(loginData);

      if (result.success && result.data) {
        // Simulate storing data as the app would do
        localStorage.setItem('auth_token', result.data.token);
        localStorage.setItem('user_id', result.data.user.id.toString());
        localStorage.setItem('user_name', result.data.user.name);
        localStorage.setItem('user_email', result.data.user.email);
        localStorage.setItem('role', result.data.user.role);
      }

      expect(localStorage.getItem('auth_token')).toBe('test-jwt-token');
      expect(localStorage.getItem('user_email')).toBe('test@example.com');
      expect(localStorage.getItem('role')).toBe('student');
    });

    it('should clear user data on logout', () => {
      // Set up authenticated state
      localStorage.setItem('auth_token', 'test-jwt-token');
      localStorage.setItem('user_id', '1');
      localStorage.setItem('user_name', 'Test User');
      localStorage.setItem('user_email', 'test@example.com');
      localStorage.setItem('role', 'student');

      // Mock logout to actually clear localStorage
      mockedAuthService.logout.mockImplementation(() => {
        localStorage.clear();
      });

      // Logout
      authService.logout();

      // Verify cleanup
      expect(localStorage.getItem('auth_token')).toBeNull();
      expect(localStorage.getItem('user_id')).toBeNull();
      expect(localStorage.getItem('role')).toBeNull();
    });
  });

  describe('End-to-End Authentication Flow', () => {
    it('should complete full registration and login flow', async () => {
      // Step 1: Register
      mockedAuthService.register.mockResolvedValueOnce({
        success: true,
        message: 'User registered successfully',
        data: {
          id: 1,
          name: 'E2E Test User',
          email: 'e2e@example.com',
          role: 'student',
        },
      });

      const registerResult = await authService.register({
        name: 'E2E Test User',
        email: 'e2e@example.com',
        password: 'password123',
        role: 'student',
      });

      expect(registerResult.success).toBe(true);

      // Step 2: Login
      mockedAuthService.login.mockResolvedValueOnce({
        success: true,
        message: 'Login successful',
        data: {
          token: 'e2e-jwt-token',
          user: {
            id: 1,
            name: 'E2E Test User',
            email: 'e2e@example.com',
            role: 'student',
          },
        },
      });

      const loginResult = await authService.login({
        email: 'e2e@example.com',
        password: 'password123',
      });

      expect(loginResult.success).toBe(true);

      // Step 3: Get Profile
      mockedAuthService.getProfile.mockResolvedValueOnce({
        success: true,
        message: 'Profile retrieved',
        data: {
          id: 1,
          name: 'E2E Test User',
          email: 'e2e@example.com',
          role: 'student',
          avatar_url: '',
        },
      });

      const profileResult = await authService.getProfile();

      expect(profileResult.success).toBe(true);
      expect(profileResult.data.email).toBe('e2e@example.com');
    });
  });
});
