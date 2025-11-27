import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllBookings, updateBookingStatus, Booking } from '../../services/adminService';
import AdminLayout from '../../components/admin/AdminLayout';
import LoadingSpinner from '../../components/admin/LoadingSpinner';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import { useToast } from '../../components/admin/ToastContainer';
import { CheckCircle, XCircle, Clock, Filter } from 'react-feather';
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

const AdminBookingsPage: React.FC = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [confirmAction, setConfirmAction] = useState<{ id: number; status: string } | null>(null);
  const { showSuccess, showError } = useToast();

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      const filters = filter === 'all' ? {} : { status: filter };
      const data = await getAllBookings(filters);
      setBookings(data);
    } catch (err: any) {
      showError('Failed to load bookings', err.message);
    } finally {
      setLoading(false);
    }
  }, [filter, showError]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleStatusChange = async (bookingId: number, newStatus: string) => {
    try {
      await updateBookingStatus(bookingId, newStatus);
      showSuccess('Booking status updated successfully!');
      fetchBookings();
    } catch (err: any) {
      showError('Failed to update status', err.message);
    }
  };

  const getStatusBadgeClass = (status: string) => {
    if (status === 'Pending') return 'admin-badge warning';
    if (status === 'Confirmed') return 'admin-badge success';
    if (status === 'Cancelled') return 'admin-badge error';
    if (status === 'Completed') return 'admin-badge info';
    return 'admin-badge neutral';
  };

  const handleLogout = () => {
    navigate('/login');
  };

  return (
    <AdminLayout 
      currentPage="admin-bookings"
      onLogout={handleLogout}
      pageTitle="Manage Bookings"
    >
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="admin-card">
          <div className="admin-card-header">
            <div>
              <h2 className="admin-card-title">All Bookings</h2>
              <p className="admin-card-subtitle">Total {bookings.length} booking requests</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--admin-spacing-sm)' }}>
              <Filter size={18} />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="admin-form-select"
                style={{ minWidth: '150px' }}
              >
                <option value="all">All Bookings</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Cancelled">Cancelled</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          {bookings.length === 0 ? (
            <div className="admin-empty-state">
              <div className="admin-empty-state-icon">
                <Clock size={60} />
              </div>
              <div className="admin-empty-state-title">No Bookings Found</div>
              <div className="admin-empty-state-description">
                {filter !== 'all' 
                  ? `No ${filter.toLowerCase()} bookings at the moment.` 
                  : 'No booking requests have been made yet.'}
              </div>
            </div>
          ) : (
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>User Details</th>
                    <th>Facility</th>
                    <th>Date & Time</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>
                        <span style={{ 
                          fontWeight: 700, 
                          color: 'var(--admin-primary)',
                          fontSize: '0.875rem'
                        }}>
                          #{booking.id}
                        </span>
                      </td>
                      <td>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--admin-gray-900)' }}>
                            {booking.user_name || 'N/A'}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--admin-primary)', fontWeight: 500 }}>
                            {booking.user_email || 'N/A'}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--admin-gray-500)', marginTop: '2px' }}>
                            User ID: {booking.user_id}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span style={{ fontWeight: 600, color: 'var(--admin-gray-900)' }}>
                          {booking.facility_name}
                        </span>
                      </td>
                      <td>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--admin-gray-900)' }}>
                            {booking.date}
                          </div>
                          <div style={{ fontSize: '0.875rem', color: 'var(--admin-gray-600)' }}>
                            {booking.time_slot}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={getStatusBadgeClass(booking.status)}>
                          {booking.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 'var(--admin-spacing-sm)' }}>
                          {booking.status === 'Pending' && (
                            <>
                              <button
                                onClick={() => setConfirmAction({ id: booking.id, status: 'Confirmed' })}
                                className="admin-btn admin-btn-success admin-btn-sm"
                              >
                                <CheckCircle size={14} />
                                Approve
                              </button>
                              <button
                                onClick={() => setConfirmAction({ id: booking.id, status: 'Cancelled' })}
                                className="admin-btn admin-btn-error admin-btn-sm"
                              >
                                <XCircle size={14} />
                                Reject
                              </button>
                            </>
                          )}
                          {booking.status === 'Confirmed' && (
                            <button
                              onClick={() => setConfirmAction({ id: booking.id, status: 'Completed' })}
                              className="admin-btn admin-btn-primary admin-btn-sm"
                            >
                              <CheckCircle size={14} />
                              Complete
                            </button>
                          )}
                          {(booking.status === 'Cancelled' || booking.status === 'Completed') && (
                            <span style={{ fontSize: '0.75rem', color: 'var(--admin-gray-400)' }}>
                              No actions
                            </span>
                          )}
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

      {/* Confirmation Dialog */}
      {confirmAction && (
        <ConfirmDialog
          title={`${confirmAction.status} Booking`}
          message={`Are you sure you want to mark this booking as ${confirmAction.status.toLowerCase()}?`}
          confirmText="Confirm"
          cancelText="Cancel"
          type={confirmAction.status === 'Cancelled' ? 'danger' : 'info'}
          onConfirm={() => handleStatusChange(confirmAction.id, confirmAction.status)}
          onCancel={() => setConfirmAction(null)}
        />
      )}
    </AdminLayout>
  );
};

export default AdminBookingsPage;
