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

const MyBookingsPage: React.FC = () => {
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
  const [showPenaltyModal, setShowPenaltyModal] = useState(false);
  const [showConfirmCancelModal, setShowConfirmCancelModal] = useState(false);
  const [bookingToCancel, setBookingToCancel] = useState<number | null>(null);
  const [isProcessingCancellation, setIsProcessingCancellation] = useState(false);

  const loadActiveBookings = async () => {
    const result = await bookingService.getBookingHistory();
    if (result.success && result.data) {
      const allBookings = Array.isArray(result.data) ? result.data : [result.data];

      // Helper function to check if booking is in the future
      const isFutureBooking = (booking: Booking) => {
        try {
          const bookingDate = new Date(booking.date);
          const now = new Date();

          // Extract start time from time_slot (format: "08:00 - 09:00")
          const startTime = booking.time_slot.split('-')[0].trim();
          const [hours, minutes] = startTime.split(':').map(Number);

          bookingDate.setHours(hours, minutes, 0, 0);

          return bookingDate > now;
        } catch (e) {
          // If date parsing fails, consider it future to be safe
          return true;
        }
      };

      // Filter only active bookings (pending or confirmed) that are in the future
      const activeBookings = allBookings.filter(
        (booking: Booking) => {
          const isActiveStatus = booking.status.toLowerCase() === 'pending' ||
                               booking.status.toLowerCase() === 'confirmed';
          return isActiveStatus && isFutureBooking(booking);
        }
      );
      setBookings(activeBookings);
      setError('');
      return;
    }

    setError(result.message || 'Failed to load bookings');
  };

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        await loadActiveBookings();
      } catch (err) {
        setError('An error occurred while loading your bookings');
      } finally {
        setLoading(false);
      }
    };
    
    fetchBookings();
  }, []);

  const handleCancelClick = (bookingId: number) => {
    setBookingToCancel(bookingId);
    setShowPenaltyModal(true);
  };

  const proceedToConfirm = () => {
    setShowPenaltyModal(false);
    setShowConfirmCancelModal(true);
  };

  const proceedToPaymentGateway = async () => {
    if (!bookingToCancel) return;
    
    setShowConfirmCancelModal(false);
    setIsProcessingCancellation(true);
    
    try {
      // Navigate to payment page with cancellation penalty amount
      navigate('/payment', { 
        state: { 
          amount: 500,
          bookingId: bookingToCancel,
          type: 'cancellation_penalty'
        } 
      });
    } catch (err) {
      setError('Failed to proceed to payment');
      setIsProcessingCancellation(false);
    }
  };

  const closeCancellationFlow = () => {
    setShowPenaltyModal(false);
    setShowConfirmCancelModal(false);
    setBookingToCancel(null);
    setIsProcessingCancellation(false);
  };

  return (
    <UserLayout>
      <div className="dashboard-container">
        <div className="dashboard-page">
          
          {/* Page Header */}
          <div className="section-header fade-in">
            <h1 className="section-title">
              <i className="fas fa-calendar-check"></i>
              My Bookings
            </h1>
            <p className="section-subtitle">View and manage your active reservations</p>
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
              <h3 className="empty-state-title">No active bookings</h3>
              <p className="empty-state-description">You don't have any active bookings. Create your first booking to get started.</p>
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
                            booking.status.toLowerCase() === 'pending' ? 'clock' : 'info-circle'
                          }`}></i>
                          {booking.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button 
                          onClick={() => handleCancelClick(booking.id)}
                          className="action-btn cancel"
                        >
                          <i className="fas fa-times-circle"></i>
                          Cancel
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {showPenaltyModal && (
            <div className="booking-modal-overlay" onClick={closeCancellationFlow}>
              <div className="booking-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="booking-modal-header">
                  <h3>Cancellation Penalty Notice</h3>
                </div>
                <div className="booking-modal-body">
                  <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                    <div style={{
                      fontSize: '48px',
                      marginBottom: '15px',
                      backgroundColor: '#fee2e2',
                      width: '80px',
                      height: '80px',
                      margin: '0 auto 15px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#dc2626'
                    }}>
                      ⚠️
                    </div>
                    <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '10px' }}>
                      Nu. 500 Penalty
                    </p>
                  </div>
                  <p style={{ marginBottom: '15px', lineHeight: '1.6', color: '#4b5563' }}>
                    Canceling this booking will apply a <strong>cancellation penalty of Nu. 500</strong>.
                  </p>
                  <p className="booking-modal-note" style={{ marginBottom: '0' }}>
                    This policy helps prevent excessive and unnecessary bookings. Do you want to proceed?
                  </p>
                </div>
                <div className="booking-modal-footer">
                  <button className="booking-modal-btn secondary" onClick={closeCancellationFlow}>
                    No, Keep Booking
                  </button>
                  <button className="booking-modal-btn danger" onClick={proceedToConfirm}>
                    Yes, I Accept the Penalty
                  </button>
                </div>
              </div>
            </div>
          )}

          {showConfirmCancelModal && (
            <div className="booking-modal-overlay" onClick={closeCancellationFlow}>
              <div className="booking-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="booking-modal-header">
                  <h3>Confirm Cancellation</h3>
                </div>
                <div className="booking-modal-body">
                  <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                    <div style={{
                      fontSize: '48px',
                      marginBottom: '15px',
                      backgroundColor: '#fef3c7',
                      width: '80px',
                      height: '80px',
                      margin: '0 auto 15px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#d97706'
                    }}>
                      ❓
                    </div>
                  </div>
                  <p style={{ marginBottom: '15px', lineHeight: '1.6', color: '#4b5563', textAlign: 'center' }}>
                    Are you sure you want to cancel this booking?
                  </p>
                  <p style={{ marginBottom: '0', lineHeight: '1.6', color: '#6b7280', textAlign: 'center', fontSize: '14px' }}>
                    You will be charged <strong>Nu. 500</strong> as the cancellation penalty and will be redirected to the payment gateway.
                  </p>
                </div>
                <div className="booking-modal-footer">
                  <button className="booking-modal-btn secondary" onClick={closeCancellationFlow}>
                    No, Cancel This
                  </button>
                  <button 
                    className="booking-modal-btn danger" 
                    onClick={proceedToPaymentGateway}
                    disabled={isProcessingCancellation}
                  >
                    {isProcessingCancellation ? 'Processing...' : 'Yes, Cancel & Pay Penalty'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </UserLayout>
  );
};

export default MyBookingsPage;
