import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllUsers, deleteUser, User } from '../../services/adminService';
import AdminLayout from '../../components/admin/AdminLayout';
import LoadingSpinner from '../../components/admin/LoadingSpinner';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import { useToast } from '../../components/admin/ToastContainer';
import { Search, Trash2, Shield, User as UserIcon } from 'react-feather';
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

const AdminUsersPage: React.FC = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const { showSuccess, showError } = useToast();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await getAllUsers();
      setUsers(data);
    } catch (err: any) {
      showError('Failed to load users', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId: number) => {
    try {
      await deleteUser(userId);
      setUsers(users.filter(u => u.id !== userId));
      showSuccess('User deleted successfully');
    } catch (err: any) {
      showError('Failed to delete user', err.message);
    }
  };

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleLogout = () => {
    navigate('/login');
  };

  return (
    <AdminLayout 
      currentPage="admin-users"
      onLogout={handleLogout}
      pageTitle="Manage Users"
    >
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="admin-card">
          <div className="admin-card-header">
            <div>
              <h2 className="admin-card-title">All Users</h2>
              <p className="admin-card-subtitle">Total {users.length} registered users</p>
            </div>
            <div className="admin-search-bar">
              <Search className="admin-search-icon" size={18} />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="admin-search-input"
              />
            </div>
          </div>

          {filteredUsers.length === 0 ? (
            <div className="admin-empty-state">
              <div className="admin-empty-state-icon">
                <UserIcon size={60} />
              </div>
              <div className="admin-empty-state-title">No Users Found</div>
              <div className="admin-empty-state-description">
                {searchTerm ? 'Try adjusting your search criteria.' : 'No users have registered yet.'}
              </div>
            </div>
          ) : (
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User Info</th>
                    <th>Contact</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--admin-spacing-md)' }}>
                          <div style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            background: 'var(--admin-primary-lighter)',
                            color: 'var(--admin-primary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '0.875rem'
                          }}>
                            {user.name.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--admin-gray-900)' }}>
                              {user.name}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--admin-gray-500)' }}>
                              ID: {user.id}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div>
                          <div style={{ fontWeight: 500, color: 'var(--admin-gray-900)' }}>
                            {user.email}
                          </div>
                          <div style={{ fontSize: '0.875rem', color: 'var(--admin-gray-500)' }}>
                            {user.phone || 'No phone'}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={user.role === 'admin' ? 'admin-badge info' : 'admin-badge neutral'}>
                          {user.role === 'admin' ? (
                            <>
                              <Shield size={12} style={{ marginRight: '4px' }} />
                              Admin
                            </>
                          ) : (
                            <>
                              <UserIcon size={12} style={{ marginRight: '4px' }} />
                              User
                            </>
                          )}
                        </span>
                      </td>
                      <td>
                        <span className={user.is_active ? 'admin-badge success' : 'admin-badge error'}>
                          {user.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        {user.role !== 'admin' ? (
                          <button
                            onClick={() => setDeleteConfirm(user.id)}
                            className="admin-btn admin-btn-error admin-btn-sm"
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: 'var(--admin-gray-400)' }}>
                            Protected
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirm !== null && (
        <ConfirmDialog
          title="Delete User"
          message="Are you sure you want to delete this user? All their bookings and data will be removed."
          confirmText="Delete"
          cancelText="Cancel"
          type="danger"
          onConfirm={() => handleDeleteUser(deleteConfirm)}
          onCancel={() => setDeleteConfirm(null)}
        />
      )}
    </AdminLayout>
  );
};

export default AdminUsersPage;
