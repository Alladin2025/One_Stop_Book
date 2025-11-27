import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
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

  return (
    <div className="auth-container">
      <div className="auth-card fade-in">
        {/* Header */}
        <div className="auth-header">
          <div className="auth-icon">
            <i className="fas fa-user-plus"></i>
          </div>
          <h1 className="auth-title">Create Account</h1>
          <p className="auth-subtitle">
            Already have an account?{' '}
            <button onClick={() => navigate('/login')}>Login here</button>
          </p>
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
            <label htmlFor="name" className="auth-label">
              <i className="fas fa-user mr-2"></i>
              Full Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loading}
              className="auth-input"
              placeholder="Enter your full name"
              required
            />
          </div>

          {/* Email Field */}
          <div className="auth-form-group">
            <label htmlFor="email" className="auth-label">
              <i className="fas fa-envelope mr-2"></i>
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              className="auth-input"
              placeholder="Enter your email"
              required
            />
          </div>

          {/* Phone Number Field */}
          <div className="auth-form-group">
            <label htmlFor="phone" className="auth-label">
              <i className="fas fa-phone mr-2"></i>
              Phone Number
            </label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={loading}
              className="auth-input"
              placeholder="Enter your phone number"
            />
          </div>

          {/* Password Field */}
          <div className="auth-form-group">
            <label htmlFor="password" className="auth-label">
              <i className="fas fa-lock mr-2"></i>
              Password
            </label>
            <div className="auth-input-wrapper">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className="auth-input"
                placeholder="Create a password"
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
            <label htmlFor="confirmPassword" className="auth-label">
              <i className="fas fa-lock mr-2"></i>
              Confirm Password
            </label>
            <div className="auth-input-wrapper">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
                className="auth-input"
                placeholder="Confirm your password"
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
            className="auth-submit-btn"
          >
            {loading ? (
              <>
                <i className="fas fa-spinner fa-spin mr-2"></i>
                Creating Account...
              </>
            ) : (
              <>
                <i className="fas fa-user-check mr-2"></i>
                Create Account
              </>
            )}
          </button>
        </form>

        {/* Terms and Privacy */}
        <p style={{ 
          fontSize: '0.875rem', 
          color: '#6b7280', 
          textAlign: 'center', 
          marginTop: '1.5rem' 
        }}>
          By creating an account, you agree to our{' '}
          <button style={{ color: '#6366f1', fontWeight: '500' }}>Terms of Service</button>
          {' '}and{' '}
          <button style={{ color: '#6366f1', fontWeight: '500' }}>Privacy Policy</button>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;