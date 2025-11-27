import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getAllMaintenance,
  getAllFacilities,
  createMaintenance,
  updateMaintenance,
  deleteMaintenance,
  Maintenance,
  Facility,
} from '../../services/adminService';
import AdminLayout from '../../components/admin/AdminLayout';
import LoadingSpinner from '../../components/admin/LoadingSpinner';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import { useToast } from '../../components/admin/ToastContainer';
import { Plus, Edit2, Trash2, Tool, X, Calendar } from 'react-feather';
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

const AdminMaintenancePage: React.FC = () => {
  const navigate = useNavigate();
  const [maintenances, setMaintenances] = useState<Maintenance[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingMaintenance, setEditingMaintenance] = useState<Maintenance | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const { showSuccess, showError } = useToast();
  
  const [formData, setFormData] = useState({
    facility_id: 0,
    start_date: '',
    end_date: '',
    description: '',
    status: 'Scheduled',
    notes: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [maintenanceData, facilitiesData] = await Promise.all([
        getAllMaintenance(),
        getAllFacilities(),
      ]);
      setMaintenances(maintenanceData);
      setFacilities(facilitiesData);
    } catch (err: any) {
      showError('Failed to load data', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingMaintenance) {
        await updateMaintenance(editingMaintenance.id, formData);
        showSuccess('Maintenance schedule updated successfully!');
      } else {
        await createMaintenance(formData);
        showSuccess('Maintenance schedule created successfully!');
      }
      setShowModal(false);
      resetForm();
      fetchData();
    } catch (err: any) {
      showError('Operation failed', err.message);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteMaintenance(id);
      showSuccess('Maintenance schedule deleted successfully!');
      fetchData();
    } catch (err: any) {
      showError('Failed to delete', err.message);
    }
  };

  const handleEdit = (maintenance: Maintenance) => {
    setEditingMaintenance(maintenance);
    setFormData({
      facility_id: maintenance.facility_id,
      start_date: maintenance.start_date,
      end_date: maintenance.end_date,
      description: maintenance.description,
      status: maintenance.status,
      notes: maintenance.notes,
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setEditingMaintenance(null);
    setFormData({
      facility_id: 0,
      start_date: '',
      end_date: '',
      description: '',
      status: 'Scheduled',
      notes: '',
    });
  };

  const getStatusBadgeClass = (status: string) => {
    if (status === 'Scheduled') return 'admin-badge info';
    if (status === 'InProgress') return 'admin-badge warning';
    if (status === 'Completed') return 'admin-badge success';
    if (status === 'Cancelled') return 'admin-badge error';
    return 'admin-badge neutral';
  };

  const handleLogout = () => {
    navigate('/login');
  };

  return (
    <AdminLayout 
      currentPage="admin-maintenance"
      onLogout={handleLogout}
      pageTitle="Manage Maintenance"
    >
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="admin-card">
          <div className="admin-card-header">
            <div>
              <h2 className="admin-card-title">Maintenance Schedules</h2>
              <p className="admin-card-subtitle">Manage facility maintenance and downtime</p>
            </div>
            <button
              onClick={() => { resetForm(); setShowModal(true); }}
              className="admin-btn admin-btn-primary"
            >
              <Plus size={18} />
              Schedule Maintenance
            </button>
          </div>

          {maintenances.length === 0 ? (
            <div className="admin-empty-state">
              <div className="admin-empty-state-icon">
                <Tool size={60} />
              </div>
              <div className="admin-empty-state-title">No Maintenance Schedules</div>
              <div className="admin-empty-state-description">
                Schedule facility maintenance to keep your grounds in top condition.
              </div>
              <button
                onClick={() => { resetForm(); setShowModal(true); }}
                className="admin-btn admin-btn-primary"
                style={{ marginTop: 'var(--admin-spacing-lg)' }}
              >
                <Plus size={18} />
                Schedule Maintenance
              </button>
            </div>
          ) : (
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Facility</th>
                    <th>Schedule</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {maintenances.map((maintenance) => (
                    <tr key={maintenance.id}>
                      <td>
                        <span style={{ 
                          fontWeight: 700, 
                          color: 'var(--admin-primary)',
                          fontSize: '0.875rem'
                        }}>
                          #{maintenance.id}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontWeight: 600, color: 'var(--admin-gray-900)' }}>
                          {maintenance.facility_name}
                        </span>
                      </td>
                      <td>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--admin-gray-900)', fontSize: '0.875rem' }}>
                            Start: {maintenance.start_date}
                          </div>
                          <div style={{ fontSize: '0.875rem', color: 'var(--admin-gray-600)' }}>
                            End: {maintenance.end_date}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{ maxWidth: '300px' }}>
                          <div style={{ fontSize: '0.875rem', color: 'var(--admin-gray-700)' }}>
                            {maintenance.description}
                          </div>
                          {maintenance.notes && (
                            <div style={{ 
                              fontSize: '0.75rem', 
                              color: 'var(--admin-gray-500)',
                              marginTop: '4px',
                              fontStyle: 'italic'
                            }}>
                              Note: {maintenance.notes}
                            </div>
                          )}
                        </div>
                      </td>
                      <td>
                        <span className={getStatusBadgeClass(maintenance.status)}>
                          {maintenance.status === 'InProgress' ? 'In Progress' : maintenance.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 'var(--admin-spacing-sm)' }}>
                          <button
                            onClick={() => handleEdit(maintenance)}
                            className="admin-btn admin-btn-primary admin-btn-sm"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(maintenance.id)}
                            className="admin-btn admin-btn-error admin-btn-sm"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Maintenance Modal */}
      {showModal && (
        <div className="admin-modal-overlay" onClick={() => { setShowModal(false); resetForm(); }}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">{editingMaintenance ? 'Edit' : 'Schedule'} Maintenance</h3>
              <button className="admin-modal-close" onClick={() => { setShowModal(false); resetForm(); }}>
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="admin-modal-body">
                <div className="admin-form-group">
                  <label className="admin-form-label required">Facility</label>
                  <select
                    value={formData.facility_id}
                    onChange={(e) => setFormData({...formData, facility_id: parseInt(e.target.value)})}
                    className="admin-form-select"
                    required
                  >
                    <option value="">Select Facility</option>
                    {facilities.map((facility) => (
                      <option key={facility.id} value={facility.id}>
                        {facility.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="admin-grid admin-grid-2">
                  <div className="admin-form-group">
                    <label className="admin-form-label required">Start Date</label>
                    <input
                      type="date"
                      value={formData.start_date}
                      onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                      className="admin-form-input"
                      required
                    />
                  </div>
                  <div className="admin-form-group">
                    <label className="admin-form-label required">End Date</label>
                    <input
                      type="date"
                      value={formData.end_date}
                      onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                      className="admin-form-input"
                      required
                    />
                  </div>
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label required">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="admin-form-textarea"
                    placeholder="Describe the maintenance work..."
                    rows={3}
                    required
                  />
                </div>

                {editingMaintenance && (
                  <div className="admin-form-group">
                    <label className="admin-form-label">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({...formData, status: e.target.value})}
                      className="admin-form-select"
                    >
                      <option value="Scheduled">Scheduled</option>
                      <option value="InProgress">In Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                )}

                <div className="admin-form-group">
                  <label className="admin-form-label">Notes (Optional)</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    className="admin-form-textarea"
                    placeholder="Additional notes or instructions..."
                    rows={2}
                  />
                </div>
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
                  <Calendar size={16} />
                  {editingMaintenance ? 'Update' : 'Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirm !== null && (
        <ConfirmDialog
          title="Delete Maintenance Schedule"
          message="Are you sure you want to delete this maintenance schedule? This action cannot be undone."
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

export default AdminMaintenancePage;
