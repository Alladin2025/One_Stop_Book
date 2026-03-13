import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import UserLayout from '../components/user/UserLayout';
import bookingService from '../services/bookingService';
import '../styles/user-dashboard-new.css';

interface Booking {
  id: number;
  facility_name?: string;
  date: string;
  time_slot: string;
  status: string;
}

const UserDashboard: React.FC = () => {
  const navigate = useNavigate();
  const userName = localStorage.getItem('user_name') || 'User';
  
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    upcoming: 0,
    pending: 0,
    completed: 0,
    total: 0
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const result = await bookingService.getBookingHistory();
        if (result.success && result.data) {
          const bookings = Array.isArray(result.data) ? result.data : [result.data];
          
          // Calculate stats
          const now = new Date();
          const upcoming = bookings.filter(b => 
            b.status.toLowerCase() === 'confirmed' && new Date(b.date) >= now
          ).length;
          const pending = bookings.filter(b => 
            b.status.toLowerCase() === 'pending'
          ).length;
          const completed = bookings.filter(b => 
            b.status.toLowerCase() === 'completed'
          ).length;
          
          setStats({
            upcoming,
            pending,
            completed,
            total: bookings.length
          });
          
          // Get recent bookings (last 5)
          setRecentBookings(bookings.slice(0, 5));
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const getStatusBadgeClass = (status: string) => {
    const statusLower = status.toLowerCase();
    if (statusLower === 'confirmed') return 'status-success';
    if (statusLower === 'pending') return 'status-warning';
    if (statusLower === 'cancelled') return 'status-error';
    return 'status-info';
  };

  return (
    <UserLayout>
      <div className="dashboard-content">
        {/* Welcome Section */}
        <div className="welcome-section">
          <div className="welcome-content">
            <h1 className="welcome-title">Welcome back, {userName}! 👋</h1>
            <p className="welcome-subtitle">Here's your activity overview</p>
          </div>
          <div className="welcome-actions">
            <button className="btn-primary" onClick={() => navigate('/booking')}>
              <i className="fas fa-plus-circle"></i>
              New Booking
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card card-gradient-1">
            <div className="stat-icon">
              <i className="fas fa-calendar-alt"></i>
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.upcoming}</div>
              <div className="stat-label">Upcoming Bookings</div>
            </div>
          </div>

          <div className="stat-card card-gradient-2">
            <div className="stat-icon">
              <i className="fas fa-hourglass-half"></i>
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.pending}</div>
              <div className="stat-label">Pending Approvals</div>
            </div>
          </div>

          <div className="stat-card card-gradient-3">
            <div className="stat-icon">
              <i className="fas fa-check"></i>
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.completed}</div>
              <div className="stat-label">Completed Bookings</div>
            </div>
          </div>

          <div className="stat-card card-gradient-4">
            <div className="stat-icon">
              <i className="fas fa-clipboard-list"></i>
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.total}</div>
              <div className="stat-label">Total Bookings</div>
            </div>
          </div>
        </div>

        {/* Recent Activity Section */}
        <div className="section-card">
          <div className="section-header">
            <div>
              <h2 className="section-title">
                <i className="fas fa-stream"></i>
                Recent Activity
              </h2>
              <p className="section-subtitle">Your latest bookings</p>
            </div>
            <button className="btn-text" onClick={() => navigate('/history')}>
              View All
              <i className="fas fa-arrow-right"></i>
            </button>
          </div>

          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading your bookings...</p>
            </div>
          ) : recentBookings.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <i className="fas fa-calendar"></i>
              </div>
              <h3>No bookings yet</h3>
              <p>Start by browsing available grounds</p>
              <button className="btn-primary" onClick={() => navigate('/booking')}>
                <i className="fas fa-search"></i>
                Browse Grounds
              </button>
            </div>
          ) : (
            <div className="activity-list">
              {recentBookings.map((booking) => (
                <div key={booking.id} className="activity-item">
                  <div className="activity-icon">
                    <i className="fas fa-futbol"></i>
                  </div>
                  <div className="activity-details">
                    <div className="activity-title">
                      {booking.facility_name || `Facility #${booking.id}`}
                    </div>
                    <div className="activity-meta">
                      <span>
                        <i className="fas fa-calendar"></i>
                        {new Date(booking.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </span>
                      <span>
                        <i className="fas fa-clock"></i>
                        {booking.time_slot}
                      </span>
                    </div>
                  </div>
                  <div className={`activity-status ${getStatusBadgeClass(booking.status)}`}>
                    <i className={`fas fa-${
                      booking.status.toLowerCase() === 'confirmed' ? 'check-circle' :
                      booking.status.toLowerCase() === 'pending' ? 'clock' :
                      booking.status.toLowerCase() === 'cancelled' ? 'times-circle' : 'info-circle'
                    }`}></i>
                    {booking.status}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="quick-actions-grid">
          <button className="action-card" onClick={() => navigate('/booking')}>
            <div className="action-icon">
              <i className="fas fa-search"></i>
            </div>
            <h3>Browse Grounds</h3>
            <p>Find and book your favorite sports facility</p>
          </button>

          <button className="action-card" onClick={() => navigate('/history')}>
            <div className="action-icon">
              <i className="fas fa-list"></i>
            </div>
            <h3>View History</h3>
            <p>Check all your past and upcoming bookings</p>
          </button>

          <button className="action-card" onClick={() => navigate('/profile')}>
            <div className="action-icon">
              <i className="fas fa-user-cog"></i>
            </div>
            <h3>Update Profile</h3>
            <p>Manage your account settings and preferences</p>
          </button>
        </div>
      </div>
    </UserLayout>
  );
};

export default UserDashboard;
