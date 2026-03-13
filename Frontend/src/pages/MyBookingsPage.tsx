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
  const [success, setSuccess] = useState('');
  const [showPenaltyModal, setShowPenaltyModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [bookingToCancel, setBookingToCancel] = useState<number | null>(null);
  const [isProcessingCancellation, setIsProcessingCancellation] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'wallet'>('card');
  const [paymentForm, setPaymentForm] = useState({
    cardNumber: '',
    cardHolder: '',
    expiry: '',
    cvv: '',
    walletId: '',
  });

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

  const proceedToPayment = () => {
    setShowPenaltyModal(false);
    setShowPaymentModal(true);
  };

  const closeCancellationFlow = () => {
    setShowPenaltyModal(false);
    setShowPaymentModal(false);
    setBookingToCancel(null);
    setIsProcessingCancellation(false);
    setPaymentMethod('card');
    setPaymentForm({ cardNumber: '', cardHolder: '', expiry: '', cvv: '', walletId: '' });
  };

  const handleCancelWithPenalty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingToCancel) return;

    if (paymentMethod === 'card') {
      if (!paymentForm.cardNumber || !paymentForm.cardHolder || !paymentForm.expiry || !paymentForm.cvv) {
        setError('Please complete all card details to continue.');
        return;
      }
    }

    if (paymentMethod === 'wallet' && !paymentForm.walletId) {
      setError('Please enter your wallet ID to continue.');
      return;
    }

    setIsProcessingCancellation(true);
    setError('');
    try {
      const result = await bookingService.cancelBooking(bookingToCancel.toString());
      if (result.success) {
        await loadActiveBookings();
        setSuccess('Cancellation completed. Nu. 500 penalty payment recorded.');
        closeCancellationFlow();
      } else {
        setError(result.message || 'Failed to cancel booking');
      }
    } catch (err) {
      setError('An error occurred while canceling the booking');
    } finally {
      setIsProcessingCancellation(false);
    }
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
                  <h3>Cancellation Confirmation</h3>
                </div>
                <div className="booking-modal-body">
                  <p>
                    Canceling this booking will apply a penalty of <strong>Nu. 500</strong>.
                  </p>
                  <p className="booking-modal-note">
                    This policy helps prevent excessive and unnecessary bookings.
                  </p>
                </div>
                <div className="booking-modal-footer">
                  <button className="booking-modal-btn secondary" onClick={closeCancellationFlow}>
                    No, Keep Booking
                  </button>
                  <button className="booking-modal-btn danger" onClick={proceedToPayment}>
                    Yes, I'm Sure
                  </button>
                </div>
              </div>
            </div>
          )}

          {showPaymentModal && (
            <div className="booking-modal-overlay" onClick={closeCancellationFlow}>
              <div className="booking-modal-card booking-payment-modal" onClick={(e) => e.stopPropagation()}>
                <div className="booking-modal-header">
                  <h3>Penalty Payment Gateway</h3>
                  <span className="booking-payment-amount">Amount: Nu. 500</span>
                </div>

                <form onSubmit={handleCancelWithPenalty}>
                  <div className="booking-modal-body">
                    <div className="booking-payment-methods">
                      <button
                        type="button"
                        className={`payment-method-pill ${paymentMethod === 'card' ? 'active' : ''}`}
                        onClick={() => setPaymentMethod('card')}
                      >
                        Card
                      </button>
                      <button
                        type="button"
                        className={`payment-method-pill ${paymentMethod === 'wallet' ? 'active' : ''}`}
                        onClick={() => setPaymentMethod('wallet')}
                      >
                        Wallet
                      </button>
                    </div>

                    {paymentMethod === 'card' ? (
                      <div className="booking-payment-grid">
                        <input
                          type="text"
                          placeholder="Card Number"
                          value={paymentForm.cardNumber}
                          onChange={(e) => setPaymentForm((prev) => ({ ...prev, cardNumber: e.target.value }))}
                          className="booking-payment-input"
                        />
                        <input
                          type="text"
                          placeholder="Card Holder Name"
                          value={paymentForm.cardHolder}
                          onChange={(e) => setPaymentForm((prev) => ({ ...prev, cardHolder: e.target.value }))}
                          className="booking-payment-input"
                        />
                        <input
                          type="text"
                          placeholder="MM/YY"
                          value={paymentForm.expiry}
                          onChange={(e) => setPaymentForm((prev) => ({ ...prev, expiry: e.target.value }))}
                          className="booking-payment-input"
                        />
                        <input
                          type="password"
                          placeholder="CVV"
                          value={paymentForm.cvv}
                          onChange={(e) => setPaymentForm((prev) => ({ ...prev, cvv: e.target.value }))}
                          className="booking-payment-input"
                        />
                      </div>
                    ) : (
                      <input
                        type="text"
                        placeholder="Wallet ID / Phone Number"
                        value={paymentForm.walletId}
                        onChange={(e) => setPaymentForm((prev) => ({ ...prev, walletId: e.target.value }))}
                        className="booking-payment-input"
                      />
                    )}
                  </div>

                  <div className="booking-modal-footer">
                    <button
                      type="button"
                      className="booking-modal-btn secondary"
                      onClick={closeCancellationFlow}
                      disabled={isProcessingCancellation}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="booking-modal-btn primary"
                      disabled={isProcessingCancellation}
                    >
                      {isProcessingCancellation ? 'Processing...' : 'Pay Nu. 500 & Cancel Booking'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </UserLayout>
  );
};

export default MyBookingsPage;
