import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import { getAuthToken, API_ENDPOINTS, removeAuthToken } from '../config/api';
import '../styles/landing.css';

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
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
        // Error checking auth, clear token and show register page
        removeAuthToken();
        setCheckingAuth(false);
      }
    };

    checkAuthentication();
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validation
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);

    try {
      const result = await authService.register({ name, email, password });
      
      if (result.success) {
        setSuccess('Account created successfully! Redirecting to login...');
        
        // Redirect to login page after 2 seconds
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else {
        const errorMessage = result.message || 'Registration failed. Please try again.';
        
        if (errorMessage.toLowerCase().includes('email')) {
          setError('Invalid email format. Please use a valid email address.');
        } else {
          setError(errorMessage);
        }
      }
    } catch (err) {
      console.error('Registration error:', err);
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
          <button onClick={() => navigate('/login')} className="auth-back-btn">
            <i className="fas fa-chevron-left"></i> Back
          </button>

          {/* Logo */}
          <div className="auth-logo">
            <img src="/logo.png" alt="Logo" className="auth-logo-img" />
          </div>

          {/* Header */}
          <div className="auth-header-simple">
            <h1 className="auth-title-simple">Sign Up</h1>
            <p className="auth-subtitle-simple">Create your account to get started.</p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="auth-alert auth-alert-error">
              <i className="fas fa-exclamation-circle auth-alert-icon"></i>
              <span>{error}</span>
            </div>
          )}

          {/* Success Alert */}
          {success && (
            <div className="auth-alert auth-alert-success">
              <i className="fas fa-check-circle auth-alert-icon"></i>
              <span>{success}</span>
            </div>
          )}

          {/* Register Form */}
          <form className="auth-form" onSubmit={handleSubmit}>
            {/* Full Name Field */}
            <div className="auth-form-group">
              <label htmlFor="name" className="auth-label-simple">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
                className="auth-input-simple"
                placeholder="Enter full name"
                required
              />
            </div>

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

            {/* Phone Number Field */}
            <div className="auth-form-group">
              <label htmlFor="phone" className="auth-label-simple">
                Phone Number
              </label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={loading}
                className="auth-input-simple"
                placeholder="Enter phone number"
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
                  placeholder="Create password"
                  required
                />
                <i 
                  className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'} auth-input-icon`}
                  onClick={() => setShowPassword(!showPassword)}
                ></i>
              </div>
              <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.5rem' }}>
                Must be at least 6 characters
              </p>
            </div>

            {/* Confirm Password Field */}
            <div className="auth-form-group">
              <label htmlFor="confirmPassword" className="auth-label-simple">
                Confirm Password
              </label>
              <div className="auth-input-wrapper">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  className="auth-input-simple"
                  placeholder="Confirm password"
                  required
                />
                <i 
                  className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'} auth-input-icon`}
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                ></i>
              </div>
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
                  Creating Account...
                </>
              ) : (
                'Create Account'
              )}
            </button>

            {/* Login Link */}
            <p className="auth-register-link">
              Already have an account? <button type="button" onClick={() => navigate('/login')}>Login</button>
            </p>

            {/* Terms and Privacy */}
            <p style={{ 
              fontSize: '0.85rem', 
              color: '#7f8c8d', 
              textAlign: 'center', 
              marginTop: '1rem' 
            }}>
              By creating an account, you agree to our{' '}
              <button type="button" style={{ color: '#4467da', fontWeight: '500', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>Terms of Service</button>
              {' '}and{' '}
              <button type="button" style={{ color: '#4467da', fontWeight: '500', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>Privacy Policy</button>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;