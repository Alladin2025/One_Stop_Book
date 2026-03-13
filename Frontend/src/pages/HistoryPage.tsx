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
          const allBookings = Array.isArray(result.data) ? result.data : [result.data];
          
          // Helper function to check if booking is in the past
          const isPastBooking = (booking: Booking) => {
            try {
              const bookingDate = new Date(booking.date);
              const now = new Date();
              
              // Extract end time from time_slot (format: "08:00 - 09:00")
              const endTime = booking.time_slot.split('-')[1].trim();
              const [hours, minutes] = endTime.split(':').map(Number);
              
              bookingDate.setHours(hours, minutes, 0, 0);
              
              return bookingDate < now;
            } catch (e) {
              return false;
            }
          };
          
          // Filter cancelled bookings OR past confirmed/pending bookings
          const historyBookings = allBookings.filter(
            (booking: Booking) => {
              const isCancelled = booking.status.toLowerCase() === 'cancelled';
              const isPastConfirmed = (booking.status.toLowerCase() === 'confirmed' || 
                                      booking.status.toLowerCase() === 'pending') && 
                                     isPastBooking(booking);
              return isCancelled || isPastConfirmed;
            }
          );
          setBookings(historyBookings);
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
            <p className="section-subtitle">View your past bookings and cancellations</p>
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
              <h3 className="empty-state-title">No booking history</h3>
              <p className="empty-state-description">Your past bookings will appear here.</p>
              <button
                onClick={() => navigate('/my-bookings')}
                className="btn btn-primary"
              >
                <i className="fas fa-calendar-check"></i>
                View My Bookings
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