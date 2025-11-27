import React, { useState, useEffect } from 'react';
import UserLayout from '../components/user/UserLayout';
import authService from '../services/authService';
import '../styles/user-profile.css';

const ProfilePage: React.FC = () => {
  
  // Get user info from localStorage
  const userName = localStorage.getItem('user_name') || '';
  const userEmail = localStorage.getItem('user_email') || '';
  
  const user = { 
    name: userName, 
    email: userEmail, 
    avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=4f46e5&color=fff`
  };
  
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    name: user.name || '',
    email: user.email || '',
    avatarUrl: user.avatarUrl || '',
    bio: '',
    phone: '',
    address: '',
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const result = await authService.getProfile();
        if (result.success && result.data) {
          const userData = result.data.user || result.data;
          setFormData({
            name: userData.name || '',
            email: userData.email || '',
            avatarUrl: userData.avatar_url || userData.avatarUrl || '',
            bio: userData.bio || '',
            phone: userData.phone || '',
            address: userData.address || '',
          });
        }
      } catch (err) {
        console.error('Error loading profile:', err);
      }
    };

    loadProfile();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const updateData = {
        name: formData.name,
        avatar_url: formData.avatarUrl,
        bio: formData.bio,
        phone: formData.phone,
        address: formData.address,
      };

      const result = await authService.updateProfile(updateData);
      
      if (result.success) {
        setSuccess('Profile updated successfully!');
        setIsEditing(false);
        
        if (result.data) {
          const userData = result.data.user || result.data;
          console.log('Profile updated:', userData);
        }
      } else {
        setError(result.message || 'Failed to update profile. Please try again.');
      }
    } catch (err) {
      setError('An error occurred. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setError('');
    setSuccess('');
  };

  return (
    <UserLayout>
      <div className="dashboard-container">
        <div className="dashboard-page">
          
          {/* Page Header */}
          <div className="section-header fade-in">
            <h1 className="section-title">
              <i className="fas fa-user-circle"></i>
              My Profile
            </h1>
            <p className="section-subtitle">Manage your personal information and settings</p>
          </div>

          {/* Alerts */}
          {error && (
            <div className="alert alert-error fade-in">
              <div className="alert-icon">
                <i className="fas fa-exclamation-circle"></i>
              </div>
              <div className="alert-content">
                <p className="alert-message">{error}</p>
              </div>
            </div>
          )}

          {success && (
            <div className="alert alert-success fade-in">
              <div className="alert-icon">
                <i className="fas fa-check-circle"></i>
              </div>
              <div className="alert-content">
                <p className="alert-message">{success}</p>
              </div>
            </div>
          )}

          <div className="profile-container">
            
            {/* Profile Card */}
            <div className="profile-card fade-in">
              <div className="profile-avatar-container">
                <img 
                  src={formData.avatarUrl || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(formData.name)} 
                  alt="Profile" 
                  className="profile-avatar"
                />
                <h2 className="profile-name">{formData.name}</h2>
                <p className="profile-email">{formData.email}</p>
              </div>
              
              {!isEditing && (
                <div className="profile-info">
                  <div className="profile-info-item">
                    <i className="fas fa-phone"></i>
                    <span>{formData.phone || 'No phone number'}</span>
                  </div>
                  <div className="profile-info-item">
                    <i className="fas fa-map-marker-alt"></i>
                    <span>{formData.address || 'No address'}</span>
                  </div>
                </div>
              )}
              
              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="btn btn-primary"
                  style={{ width: '100%', marginTop: '1.5rem' }}
                >
                  <i className="fas fa-edit"></i>
                  Edit Profile
                </button>
              )}
            </div>

            {/* Profile Details */}
            <div className="profile-details fade-in" style={{ animationDelay: '0.1s' }}>
              <h2 className="section-title" style={{ marginBottom: '1.5rem' }}>
                <i className="fas fa-info-circle"></i>
                Profile Information
              </h2>
              
              {isEditing ? (
                <form onSubmit={handleSubmit} className="profile-form">
                  <div className="form-group">
                    <label htmlFor="name" className="form-label">Full Name</label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      disabled={loading}
                      required
                      className="form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="email" className="form-label">Email Address</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      disabled
                      className="form-input"
                    />
                    <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.25rem' }}>
                      Email cannot be changed
                    </p>
                  </div>

                  <div className="form-group">
                    <label htmlFor="avatarUrl" className="form-label">Avatar URL</label>
                    <input
                      type="url"
                      id="avatarUrl"
                      name="avatarUrl"
                      value={formData.avatarUrl}
                      onChange={handleInputChange}
                      disabled={loading}
                      placeholder="https://example.com/avatar.jpg"
                      className="form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="phone" className="form-label">Phone Number</label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      disabled={loading}
                      placeholder="+1234567890"
                      className="form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="address" className="form-label">Address</label>
                    <input
                      type="text"
                      id="address"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      disabled={loading}
                      placeholder="123 Main Street, City, Country"
                      className="form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="bio" className="form-label">Bio</label>
                    <textarea
                      id="bio"
                      name="bio"
                      rows={4}
                      value={formData.bio}
                      onChange={handleInputChange}
                      disabled={loading}
                      placeholder="Tell us about yourself..."
                      className="form-textarea"
                    />
                  </div>

                  <div className="form-actions">
                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={loading}
                      className="btn btn-secondary"
                    >
                      <i className="fas fa-times"></i>
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn btn-primary"
                    >
                      {loading ? (
                        <>
                          <i className="fas fa-spinner fa-spin"></i>
                          Saving...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-save"></i>
                          Save Changes
                        </>
                      )}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="profile-display-info">
                  <div className="info-item">
                    <h3 className="info-label">Full Name</h3>
                    <p className="info-value">{formData.name}</p>
                  </div>
                  
                  <div className="info-item">
                    <h3 className="info-label">Email Address</h3>
                    <p className="info-value">{formData.email}</p>
                  </div>

                  <div className="info-item">
                    <h3 className="info-label">Phone Number</h3>
                    <p className="info-value">{formData.phone || 'Not provided'}</p>
                  </div>

                  <div className="info-item">
                    <h3 className="info-label">Address</h3>
                    <p className="info-value">{formData.address || 'Not provided'}</p>
                  </div>

                  <div className="info-item">
                    <h3 className="info-label">Bio</h3>
                    <p className="info-value" style={{ whiteSpace: 'pre-wrap' }}>
                      {formData.bio || 'No bio provided'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </UserLayout>
  );
};

export default ProfilePage;