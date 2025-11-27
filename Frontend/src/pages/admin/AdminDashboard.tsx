import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAuthToken, removeAuthToken } from '../../config/api';
import { getDashboardStats, DashboardStats } from '../../services/adminService';
import AdminLayout from '../../components/admin/AdminLayout';
import LoadingSpinner from '../../components/admin/LoadingSpinner';
import { Users, MapPin, Calendar, TrendingUp, Activity } from 'react-feather';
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

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalFacilities: 0,
    pendingBookings: 0,
    totalRevenue: 0,
    recentBookings: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is authenticated and is admin
    const token = getAuthToken();
    if (!token) {
      navigate('/login');
      return;
    }

    // Fetch dashboard stats
    fetchDashboardStats();
  }, [navigate]);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const data = await getDashboardStats();
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    removeAuthToken();
    localStorage.removeItem('user_role');
    localStorage.removeItem('user_name');
    localStorage.removeItem('user_email');
    navigate('/login');
  };

  const getStatusBadgeClass = (status: string) => {
    if (status === 'Pending') return 'admin-badge warning';
    if (status === 'Confirmed') return 'admin-badge success';
    if (status === 'Cancelled') return 'admin-badge error';
    return 'admin-badge info';
  };

  if (loading) {
    return (
      <AdminLayout 
        currentPage="admin-dashboard"
        onLogout={handleLogout}
        pageTitle="Dashboard"
      >
        <LoadingSpinner />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout 
      currentPage="admin-dashboard"
      onLogout={handleLogout}
      pageTitle="Dashboard Overview"
    >
      {/* Stats Grid */}
      <div className="admin-stats-grid">
        {/* Total Users Card */}
        <div className="admin-stat-card primary">
          <div className="admin-stat-card-content">
            <div className="admin-stat-card-info">
              <div className="admin-stat-card-label">Total Users</div>
              <div className="admin-stat-card-value">{stats.totalUsers}</div>
              <div className="admin-stat-card-change positive">
                <TrendingUp size={14} style={{ display: 'inline', marginRight: '4px' }} />
                Active members
              </div>
            </div>
            <div className="admin-stat-card-icon primary">
              <Users size={32} />
            </div>
          </div>
        </div>

        {/* Total Facilities Card */}
        <div className="admin-stat-card success">
          <div className="admin-stat-card-content">
            <div className="admin-stat-card-info">
              <div className="admin-stat-card-label">Total Facilities</div>
              <div className="admin-stat-card-value">{stats.totalFacilities}</div>
              <div className="admin-stat-card-change positive">
                <Activity size={14} style={{ display: 'inline', marginRight: '4px' }} />
                Available grounds
              </div>
            </div>
            <div className="admin-stat-card-icon success">
              <MapPin size={32} />
            </div>
          </div>
        </div>

        {/* Pending Bookings Card */}
        <div className="admin-stat-card warning">
          <div className="admin-stat-card-content">
            <div className="admin-stat-card-info">
              <div className="admin-stat-card-label">Pending Bookings</div>
              <div className="admin-stat-card-value">{stats.pendingBookings}</div>
              <div className="admin-stat-card-change">
                <Calendar size={14} style={{ display: 'inline', marginRight: '4px' }} />
                Requires action
              </div>
            </div>
            <div className="admin-stat-card-icon warning">
              <Calendar size={32} />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="admin-card" style={{ marginBottom: 'var(--admin-spacing-xl)' }}>
        <div className="admin-card-header">
          <div>
            <h2 className="admin-card-title">Quick Actions</h2>
            <p className="admin-card-subtitle">Manage your system efficiently</p>
          </div>
        </div>
        
        <div className="admin-grid admin-grid-4">
          <button
            onClick={() => navigate('/admin/facilities')}
            className="admin-btn admin-btn-primary admin-btn-lg"
            style={{ width: '100%' }}
          >
            <MapPin size={18} />
            Manage Facilities
          </button>
          <button
            onClick={() => navigate('/admin/users')}
            className="admin-btn admin-btn-success admin-btn-lg"
            style={{ width: '100%' }}
          >
            <Users size={18} />
            Manage Users
          </button>
          <button
            onClick={() => navigate('/admin/bookings')}
            className="admin-btn admin-btn-warning admin-btn-lg"
            style={{ width: '100%' }}
          >
            <Calendar size={18} />
            View Bookings
          </button>
          <button
            onClick={() => navigate('/admin/maintenance')}
            className="admin-btn admin-btn-outline admin-btn-lg"
            style={{ width: '100%' }}
          >
            <Activity size={18} />
            Maintenance
          </button>
        </div>
      </div>

      {/* Recent Bookings */}
      <div className="admin-card">
        <div className="admin-card-header">
          <div>
            <h2 className="admin-card-title">Recent Bookings</h2>
            <p className="admin-card-subtitle">Latest booking activities</p>
          </div>
          <button 
            onClick={() => navigate('/admin/bookings')}
            className="admin-btn admin-btn-ghost admin-btn-sm"
          >
            View All
          </button>
        </div>

        {stats.recentBookings.length === 0 ? (
          <div className="admin-empty-state">
            <div className="admin-empty-state-icon">
              <Calendar size={60} />
            </div>
            <div className="admin-empty-state-title">No Recent Bookings</div>
            <div className="admin-empty-state-description">
              Booking activities will appear here once users start making reservations.
            </div>
          </div>
        ) : (
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Facility</th>
                  <th>Date</th>
                  <th>Time Slot</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentBookings.slice(0, 5).map((booking) => (
                  <tr key={booking.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{booking.user_name}</div>
                    </td>
                    <td>{booking.facility_name}</td>
                    <td>{booking.date}</td>
                    <td>{booking.time_slot}</td>
                    <td>
                      <span className={getStatusBadgeClass(booking.status)}>
                        {booking.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
