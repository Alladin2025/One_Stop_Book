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
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  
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

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size should be less than 5MB');
        return;
      }

      setSelectedFile(file);
      setError('');
      
      // Create preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      let avatarUrl = formData.avatarUrl;
      
      // If a file is selected, convert it to base64
      if (selectedFile) {
        avatarUrl = await convertFileToBase64(selectedFile);
      }

      const updateData = {
        name: formData.name,
        avatar_url: avatarUrl,
        bio: formData.bio,
        phone: formData.phone,
        address: formData.address,
      };

      const result = await authService.updateProfile(updateData);
      
      if (result.success) {
        setSuccess('Profile updated successfully!');
        setIsEditing(false);
        setSelectedFile(null);
        setPreviewUrl('');
        
        if (result.data) {
          const userData = result.data.user || result.data;
          // Update formData with new avatar URL
          if (userData.avatar_url) {
            setFormData(prev => ({ ...prev, avatarUrl: userData.avatar_url || '' }));
          }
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
    setSelectedFile(null);
    setPreviewUrl('');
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

          <div className="profile-modern-container">
            
            {/* Left Side - Profile Card */}
            <div className="profile-card-modern fade-in">
              <div className="profile-avatar-section">
                <div className="avatar-circle">
                  <img 
                    src={formData.avatarUrl || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(formData.name)} 
                    alt="Profile" 
                    className="avatar-image"
                  />
                </div>
                <h2 className="profile-user-name">{formData.name}</h2>
                <p className="profile-user-email">{formData.email}</p>
              </div>
              
              <div className="profile-quick-info">
                <div className="quick-info-item">
                  <i className="fas fa-phone" style={{ color: '#6366f1' }}></i>
                  <span>{formData.phone || 'No phone number'}</span>
                </div>
                <div className="quick-info-item">
                  <i className="fas fa-map-marker-alt" style={{ color: '#6366f1' }}></i>
                  <span>{formData.address || 'No address'}</span>
                </div>
              </div>
              
              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="btn-edit-profile"
                >
                  <i className="fas fa-edit"></i>
                  Edit Profile
                </button>
              )}
            </div>

            {/* Right Side - Profile Information */}
            <div className="profile-info-panel fade-in" style={{ animationDelay: '0.1s' }}>
              <div className="info-panel-header">
                <i className="fas fa-info-circle"></i>
                <h2>Profile Information</h2>
              </div>
              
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
                    <label className="form-label">Profile Picture</label>
                    
                    {/* Image Preview */}
                    <div className="avatar-upload-preview">
                      <img
                        src={previewUrl || formData.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name)}&background=4467da&color=fff`}
                        alt="Avatar preview"
                        className="avatar-preview-image"
                      />
                    </div>

                    {/* File Upload Button */}
                    <div className="file-upload-container">
                      <input
                        type="file"
                        id="avatarFile"
                        accept="image/*"
                        onChange={handleFileSelect}
                        disabled={loading}
                        className="file-input"
                      />
                      <label htmlFor="avatarFile" className="file-upload-label">
                        <i className="fas fa-cloud-upload-alt"></i>
                        {selectedFile ? selectedFile.name : 'Choose Image'}
                      </label>
                      <p className="file-upload-hint">Max size: 5MB. Formats: JPG, PNG, GIF</p>
                    </div>

                    {/* Or use URL */}
                    <div className="form-divider">
                      <span>OR</span>
                    </div>

                    <input
                      type="url"
                      id="avatarUrl"
                      name="avatarUrl"
                      value={formData.avatarUrl}
                      onChange={handleInputChange}
                      disabled={loading || !!selectedFile}
                      placeholder="Enter image URL"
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
                <div className="profile-info-display">
                  <div className="info-field">
                    <label className="info-field-label">FULL NAME</label>
                    <p className="info-field-value">{formData.name}</p>
                  </div>
                  
                  <div className="info-field">
                    <label className="info-field-label">EMAIL ADDRESS</label>
                    <p className="info-field-value">{formData.email}</p>
                  </div>

                  <div className="info-field">
                    <label className="info-field-label">PHONE NUMBER</label>
                    <p className="info-field-value">{formData.phone || 'Not provided'}</p>
                  </div>

                  <div className="info-field">
                    <label className="info-field-label">ADDRESS</label>
                    <p className="info-field-value">{formData.address || 'Not provided'}</p>
                  </div>

                  <div className="info-field">
                    <label className="info-field-label">BIO</label>
                    <p className="info-field-value" style={{ whiteSpace: 'pre-wrap' }}>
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