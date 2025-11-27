import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import '../styles/landing.css';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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

  return (
    <div className="auth-container">
      <div className="auth-card fade-in">
        {/* Header */}
        <div className="auth-header">
          <div className="auth-icon">
            <i className="fas fa-sign-in-alt"></i>
          </div>
          <h1 className="auth-title">Welcome Back!</h1>
          <p className="auth-subtitle">
            Don't have an account?{' '}
            <button onClick={() => navigate('/register')}>Register now</button>
          </p>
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
                placeholder="Enter your password"
                required
              />
              <i 
                className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'} auth-input-icon`}
                onClick={() => setShowPassword(!showPassword)}
              ></i>
            </div>
            <div className="auth-forgot-password">
              <button type="button">Forgot password?</button>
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
                Signing in...
              </>
            ) : (
              <>
                <i className="fas fa-sign-in-alt mr-2"></i>
                Sign In
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;