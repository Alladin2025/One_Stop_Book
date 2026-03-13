import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllFacilities, createFacility, updateFacility, deleteFacility, Facility } from '../../services/adminService';
import AdminLayout from '../../components/admin/AdminLayout';
import LoadingSpinner from '../../components/admin/LoadingSpinner';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import { useToast } from '../../components/admin/ToastContainer';
import { Plus, Edit2, Trash2, MapPin, Clock, Users as UsersIcon, X } from 'react-feather';
import '../../styles/admin.css';

type Page = 
  | 'home' 
  | 'login' 
  | 'register' 
  | 'booking' 
  | 'history' 
  | 'profile' 
  | 'browse-grounds' 
  | 'admin-dashboard' 
  | 'admin-grounds' 
  | 'admin-users' 
  | 'admin-bookings'
  | 'admin-maintenance';

const AdminFacilitiesPage: React.FC = () => {
  const navigate = useNavigate();
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingFacility, setEditingFacility] = useState<Facility | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const { showSuccess, showError } = useToast();
  
  const [formData, setFormData] = useState({
    name: '',
    type: 'Basketball Court',
    description: '',
    location: '',
    college: '',
    open_time: '09:00',
    close_time: '18:00',
    image_url: '',
    features: '',
    is_available: true,
    status: 'Available',
  });
  const [imagePreview, setImagePreview] = useState<string>('');

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      setImagePreview(dataUrl);
      setFormData(prev => ({ ...prev, image_url: dataUrl }));
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    fetchFacilities();
  }, []);

  const fetchFacilities = async () => {
    try {
      setLoading(true);
      const data = await getAllFacilities();
      setFacilities(data);
    } catch (err: any) {
      showError('Failed to load facilities', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingFacility) {
        await updateFacility(editingFacility.id, formData);
        showSuccess('Facility updated successfully!');
      } else {
        const { is_available, status, ...createData } = formData;
        await createFacility(createData);
        showSuccess('Facility created successfully!');
      }
      setShowModal(false);
      resetForm();
      fetchFacilities();
    } catch (err: any) {
      showError('Operation failed', err.message);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteFacility(id);
      showSuccess('Facility deleted successfully!');
      fetchFacilities();
    } catch (err: any) {
      showError('Failed to delete facility', err.message);
    }
  };

  const handleEdit = (facility: Facility) => {
    setEditingFacility(facility);
    setFormData({
      name: facility.name,
      type: facility.type,
      description: facility.description,
      location: facility.location,
      college: facility.college || '',
      open_time: facility.open_time || '09:00',
      close_time: facility.close_time || '18:00',
      image_url: facility.image_url,
      features: facility.features,
      is_available: facility.is_available,
      status: facility.status || 'Available',
    });
    setImagePreview(facility.image_url || '');
    setShowModal(true);
  };

  const resetForm = () => {
    setEditingFacility(null);
    setImagePreview('');
    setFormData({
      name: '',
      type: 'Basketball Court',
      description: '',
      location: '',
      college: '',
      open_time: '09:00',
      close_time: '18:00',
      image_url: '',
      features: '',
      is_available: true,
      status: 'Available',
    });
  };

  const handleLogout = () => {
    navigate('/login');
  };

  return (
    <AdminLayout 
      currentPage="admin-grounds"
      onLogout={handleLogout}
      pageTitle="Manage Facilities"
    >
      {loading ? (
        <LoadingSpinner />
      ) : (
        <>
          <div className="admin-card">
            <div className="admin-card-header">
              <div>
                <h2 className="admin-card-title">All Facilities</h2>
                <p className="admin-card-subtitle">Manage sports grounds and facilities</p>
              </div>
              <button
                onClick={() => { resetForm(); setShowModal(true); }}
                className="admin-btn admin-btn-primary"
              >
                <Plus size={18} />
                Add New Facility
              </button>
            </div>

            {facilities.length === 0 ? (
              <div className="admin-empty-state">
                <div className="admin-empty-state-icon">
                  <MapPin size={60} />
                </div>
                <div className="admin-empty-state-title">No Facilities Found</div>
                <div className="admin-empty-state-description">
                  Start by adding your first sports facility to the system.
                </div>
                <button
                  onClick={() => { resetForm(); setShowModal(true); }}
                  className="admin-btn admin-btn-primary"
                  style={{ marginTop: 'var(--admin-spacing-lg)' }}
                >
                  <Plus size={18} />
                  Add Facility
                </button>
              </div>
            ) : (
              <div className="admin-grid admin-grid-3" style={{ marginTop: 'var(--admin-spacing-lg)' }}>
                {facilities.map((facility) => (
                  <div key={facility.id} className="admin-card" style={{ padding: 0, overflow: 'hidden' }}>
                    <img
                      src={facility.image_url || 'https://via.placeholder.com/400x250'}
                      alt={facility.name}
                      style={{ 
                        width: '100%', 
                        height: '200px', 
                        objectFit: 'cover' 
                      }}
                    />
                    <div style={{ padding: 'var(--admin-spacing-lg)' }}>
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'flex-start',
                        marginBottom: 'var(--admin-spacing-md)' 
                      }}>
                        <h3 style={{ 
                          fontSize: '1.125rem', 
                          fontWeight: 700, 
                          color: 'var(--admin-gray-900)',
                          flex: 1
                        }}>
                          {facility.name}
                        </h3>
                        <span className={facility.is_available ? 'admin-badge success' : 'admin-badge error'}>
                          {facility.is_available ? 'Available' : 'Unavailable'}
                        </span>
                      </div>
                      
                      <div style={{ marginBottom: 'var(--admin-spacing-md)' }}>
                        <span className="admin-badge neutral" style={{ marginRight: 'var(--admin-spacing-sm)' }}>
                          {facility.type}
                        </span>
                      </div>

                      <div style={{ 
                        display: 'flex', 
                        flexDirection: 'column', 
                        gap: 'var(--admin-spacing-sm)',
                        marginBottom: 'var(--admin-spacing-md)',
                        fontSize: '0.875rem',
                        color: 'var(--admin-gray-600)'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--admin-spacing-sm)' }}>
                          <MapPin size={16} />
                          <span>{facility.location}</span>
                        </div>
                        {facility.college && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--admin-spacing-sm)' }}>
                            <span>🏫</span>
                            <span>{facility.college}</span>
                          </div>
                        )}
                        {facility.open_time && facility.close_time && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--admin-spacing-sm)' }}>
                            <Clock size={16} />
                            <span>{facility.open_time} - {facility.close_time}</span>
                          </div>
                        )}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--admin-spacing-sm)' }}>
                          <UsersIcon size={16} />
                          <span>Capacity: {facility.capacity}</span>
                        </div>
                      </div>

                      <p style={{ 
                        fontSize: '0.875rem', 
                        color: 'var(--admin-gray-600)',
                        marginBottom: 'var(--admin-spacing-lg)',
                        lineHeight: 1.5,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical'
                      }}>
                        {facility.description}
                      </p>

                      <div style={{ display: 'flex', gap: 'var(--admin-spacing-sm)' }}>
                        <button
                          onClick={() => handleEdit(facility)}
                          className="admin-btn admin-btn-primary"
                          style={{ flex: 1 }}
                        >
                          <Edit2 size={16} />
                          Edit
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(facility.id)}
                          className="admin-btn admin-btn-error"
                          style={{ flex: 1 }}
                        >
                          <Trash2 size={16} />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Facility Modal */}
      {showModal && (
        <div className="admin-modal-overlay" onClick={() => { setShowModal(false); resetForm(); }}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">{editingFacility ? 'Edit' : 'Add New'} Facility</h3>
              <button className="admin-modal-close" onClick={() => { setShowModal(false); resetForm(); }}>
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="admin-modal-body">
                <div className="admin-grid admin-grid-2">
                  <div className="admin-form-group">
                    <label className="admin-form-label required">Facility Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="admin-form-input"
                      placeholder="e.g., Main Basketball Court"
                      required
                    />
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-form-label required">Type</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({...formData, type: e.target.value})}
                      className="admin-form-select"
                      required
                    >
                      <option>Basketball Court</option>
                      <option>Football Field</option>
                      <option>Tennis Courts</option>
                      <option>Swimming Pool</option>
                      <option>Badminton Courts</option>
                      <option>Cricket Ground</option>
                    </select>
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-form-label">College/Institution</label>
                    <input
                      type="text"
                      value={formData.college}
                      onChange={(e) => setFormData({...formData, college: e.target.value})}
                      className="admin-form-input"
                      placeholder="e.g., Tech University"
                    />
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-form-label">Opening Time</label>
                    <input
                      type="time"
                      value={formData.open_time}
                      onChange={(e) => setFormData({...formData, open_time: e.target.value})}
                      className="admin-form-input"
                    />
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-form-label">Closing Time</label>
                    <input
                      type="time"
                      value={formData.close_time}
                      onChange={(e) => setFormData({...formData, close_time: e.target.value})}
                      className="admin-form-input"
                    />
                  </div>
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label">Location</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({...formData, location: e.target.value})}
                    className="admin-form-input"
                    placeholder="e.g., North Campus, Building A"
                  />
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label">Facility Image</label>
                  <div className="admin-image-upload-area">
                    {imagePreview ? (
                      <div className="admin-image-preview">
                        <img src={imagePreview} alt="Preview" />
                        <div className="admin-image-preview-actions">
                          <label className="admin-image-change-btn">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                              <polyline points="17 8 12 3 7 8"/>
                              <line x1="12" y1="3" x2="12" y2="15"/>
                            </svg>
                            Change
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleImageUpload}
                              style={{ display: 'none' }}
                            />
                          </label>
                          <button
                            type="button"
                            className="admin-image-remove-btn"
                            onClick={() => { setImagePreview(''); setFormData(prev => ({ ...prev, image_url: '' })); }}
                          >
                            <X size={13} /> Remove
                          </button>
                        </div>
                      </div>
                    ) : (
                      <label className="admin-image-upload-label">
                        <div className="admin-image-upload-icon">
                          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                            <polyline points="17 8 12 3 7 8"/>
                            <line x1="12" y1="3" x2="12" y2="15"/>
                          </svg>
                        </div>
                        <p className="admin-image-upload-text">Click to upload image</p>
                        <p className="admin-image-upload-hint">PNG, JPG, WEBP up to 10MB</p>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          style={{ display: 'none' }}
                        />
                      </label>
                    )}
                  </div>
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="admin-form-textarea"
                    placeholder="Brief description of the facility..."
                    rows={3}
                  />
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label">Key Features</label>
                  <textarea
                    value={formData.features}
                    onChange={(e) => setFormData({...formData, features: e.target.value})}
                    className="admin-form-textarea"
                    placeholder={"Enter features separated by commas or new lines\nExample:\nFloodlights for night matches\nChanging rooms\nParking available"}
                    rows={4}
                  />
                  <p style={{ marginTop: '6px', fontSize: '0.75rem', color: 'var(--admin-gray-500)' }}>
                    These features will be shown in the user Browse Ground details page.
                  </p>
                </div>

                {editingFacility && (
                  <div className="admin-form-group">
                    <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--admin-spacing-sm)', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={formData.is_available}
                        onChange={(e) => setFormData({...formData, is_available: e.target.checked})}
                        className="admin-form-checkbox"
                      />
                      <span className="admin-form-label" style={{ margin: 0 }}>Available for Booking</span>
                    </label>
                  </div>
                )}
              </div>

              <div className="admin-modal-footer">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); resetForm(); }}
                  className="admin-btn admin-btn-ghost"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-btn admin-btn-primary"
                >
                  {editingFacility ? 'Update' : 'Create'} Facility
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirm !== null && (
        <ConfirmDialog
          title="Delete Facility"
          message="Are you sure you want to delete this facility? This action cannot be undone."
          confirmText="Delete"
          cancelText="Cancel"
          type="danger"
          onConfirm={() => handleDelete(deleteConfirm)}
          onCancel={() => setDeleteConfirm(null)}
        />
      )}
    </AdminLayout>
  );
};

export default AdminFacilitiesPage;
