import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import UserLayout from '../components/user/UserLayout';
import bookingService from '../services/bookingService';
import '../styles/user-dashboard.css';

interface Booking {
  id: number;
  facility_id: number;
  facility_name?: string;
  date: string;
  time_slot: string;
  status: string;
  notes?: string;
  total_price?: number;
}

const HistoryPage: React.FC = () => {
  const navigate = useNavigate();
  
  // Get user info from localStorage
  const userName = localStorage.getItem('user_name') || '';
  const userEmail = localStorage.getItem('user_email') || '';
  
  const user = { 
    name: userName, 
    email: userEmail, 
    avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=4f46e5&color=fff`
  };
  
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
      const fetchBookings = async () => {
      try {
        const result = await bookingService.getBookingHistory();
        if (result.success && result.data) {
          setBookings(Array.isArray(result.data) ? result.data : [result.data]);
        } else {
          setError(result.message || 'Failed to load booking history');
        }
      } catch (err) {
        setError('An error occurred while loading your bookings');
      } finally {
        setLoading(false);
      }
    };    fetchBookings();
  }, []);

  const handleCancel = async (bookingId: number) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;

    try {
      const result = await bookingService.cancelBooking(bookingId.toString());
      if (result.success) {
        // Refresh bookings
        const refreshResult = await bookingService.getBookingHistory();
        if (refreshResult.success && refreshResult.data) {
          setBookings(Array.isArray(refreshResult.data) ? refreshResult.data : [refreshResult.data]);
        }
      } else {
        alert(result.message || 'Failed to cancel booking');
      }
    } catch (err) {
      alert('An error occurred while canceling the booking');
    }
  };

  return (
    <UserLayout>
      <div className="dashboard-container">
        <div className="dashboard-page">
          
          {/* Page Header */}
          <div className="section-header fade-in">
            <h1 className="section-title">
              <i className="fas fa-history"></i>
              Booking History
            </h1>
            <p className="section-subtitle">View and manage your past and upcoming reservations</p>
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

          {loading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p className="loading-text">Loading your bookings...</p>
            </div>
          ) : bookings.length === 0 ? (
            <div className="empty-state fade-in">
              <div className="empty-state-icon">
                <i className="fas fa-calendar"></i>
              </div>
              <h3 className="empty-state-title">No bookings found</h3>
              <p className="empty-state-description">Get started by creating your first booking.</p>
              <button
                onClick={() => navigate('/booking')}
                className="btn btn-primary"
              >
                <i className="fas fa-plus-circle"></i>
                New Booking
              </button>
            </div>
          ) : (
            <div className="history-container fade-in">
              <table className="history-table">
                    <thead>
                      <tr>
                        <th>Facility</th>
                        <th>Date</th>
                        <th>Time Slot</th>
                        <th>Status</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((booking) => (
                        <tr key={booking.id}>
                          <td>
                            <strong>{booking.facility_name || `Facility #${booking.facility_id}`}</strong>
                          </td>
                          <td>
                            {new Date(booking.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                          </td>
                          <td>{booking.time_slot}</td>
                          <td>
                            <span className={`booking-status ${booking.status.toLowerCase()}`}>
                              <i className={`fas fa-${
                                booking.status.toLowerCase() === 'confirmed' ? 'check-circle' :
                                booking.status.toLowerCase() === 'pending' ? 'clock' :
                                booking.status.toLowerCase() === 'cancelled' ? 'times-circle' : 'info-circle'
                              }`}></i>
                              {booking.status}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            {booking.status.toLowerCase() === 'confirmed' || booking.status.toLowerCase() === 'pending' ? (
                              <button 
                                onClick={() => handleCancel(booking.id)}
                                className="action-btn cancel"
                              >
                                <i className="fas fa-times-circle"></i>
                                Cancel
                              </button>
                            ) : (
                              <span style={{ color: '#9ca3af' }}>N/A</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
            </div>
          )}
        </div>
      </div>
    </UserLayout>
  );
};

export default HistoryPage;