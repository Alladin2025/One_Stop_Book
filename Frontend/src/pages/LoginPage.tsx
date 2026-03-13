import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import { getAuthToken, API_ENDPOINTS, removeAuthToken } from '../config/api';
import '../styles/landing.css';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Check if user is already authenticated
  useEffect(() => {
    const checkAuthentication = async () => {
      const token = getAuthToken();
      
      if (!token) {
        setCheckingAuth(false);
        return;
      }

      try {
        // Validate token with backend
        const response = await fetch(API_ENDPOINTS.AUTH.PROFILE, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          const result = await response.json();
          const userRole = result.data.role;
          
          // User is already authenticated, redirect to appropriate page
          if (userRole === 'admin') {
            navigate('/admin', { replace: true });
          } else {
            navigate('/booking', { replace: true });
          }
        } else {
          // Token is invalid, clear it
          removeAuthToken();
          setCheckingAuth(false);
        }
      } catch (error) {
        // Error checking auth, clear token and show login page
        removeAuthToken();
        setCheckingAuth(false);
      }
    };

    checkAuthentication();
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await authService.login({ email, password });
      
      if (result.success && result.data) {
        // Login successful - get role from localStorage (already set by authService)
        const userRole = localStorage.getItem('role');
        
        // Redirect based on role
        if (userRole === 'admin') {
          // Admin users go to admin dashboard
          navigate('/admin', { replace: true });
        } else {
          // Regular users go to booking page
          navigate('/booking', { replace: true });
        }
      } else {
        setError(result.message || 'Invalid credentials. Please try again.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('An error occurred. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  // Show loading while checking authentication
  if (checkingAuth) {
    return (
      <div className="auth-container-split">
        <div className="auth-split-form">
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            <p className="mt-4 text-gray-600">Checking authentication...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container-split">
      {/* Left Side - Image */}
      <div className="auth-split-image">
        <img src="/cst.jpg" alt="CST" className="auth-side-image" />
      </div>

      {/* Right Side - Form */}
      <div className="auth-split-form">
        <div className="auth-form-inner">
          {/* Back Button */}
          <button onClick={() => navigate('/')} className="auth-back-btn">
            <i className="fas fa-chevron-left"></i> Back
          </button>

          {/* Logo */}
          <div className="auth-logo">
            <img src="/logo.png" alt="Logo" className="auth-logo-img" />
          </div>

          {/* Header */}
          <div className="auth-header-simple">
            <h1 className="auth-title-simple">Sign In</h1>
            <p className="auth-subtitle-simple">Welcome Back, Please enter your details.</p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="auth-alert auth-alert-error">
              <i className="fas fa-exclamation-circle auth-alert-icon"></i>
              <span>{error}</span>
            </div>
          )}

          {/* Login Form */}
          <form className="auth-form" onSubmit={handleSubmit}>
            {/* Email Field */}
            <div className="auth-form-group">
              <label htmlFor="email" className="auth-label-simple">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                className="auth-input-simple"
                placeholder="Enter email"
                required
              />
            </div>

            {/* Password Field */}
            <div className="auth-form-group">
              <label htmlFor="password" className="auth-label-simple">
                Password
              </label>
              <div className="auth-input-wrapper">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className="auth-input-simple"
                  placeholder="Enter password"
                  required
                />
                <i 
                  className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'} auth-input-icon`}
                  onClick={() => setShowPassword(!showPassword)}
                ></i>
              </div>
            </div>

            {/* Forgot Password and Remember Me Row */}
            <div className="auth-options-row">
              <button type="button" className="auth-forgot-link">Forgot Password?</button>
              <label className="auth-remember-label">
                <input type="checkbox" className="auth-remember-checkbox" />
                Remember Me
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="auth-submit-btn-coral"
            >
              {loading ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>

            {/* Register Link */}
            <p className="auth-register-link">
              Don't have an account? <button type="button" onClick={() => navigate('/register')}>Register</button>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;