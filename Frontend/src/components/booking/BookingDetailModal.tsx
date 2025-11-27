import React, { useState, useEffect } from 'react';
import bookingService, { Booking } from '../../services/bookingService';
import { formatDateDisplay, formatTimeSlotDisplay } from '../../utils/calendarHelpers';
import '../../styles/booking-modal.css';

export interface BookingDetailModalProps {
  bookingId: number;
  isOpen: boolean;
  onClose: () => void;
  onBookingUpdated?: () => void;
  allowEdit?: boolean;
  allowCancel?: boolean;
}

const BookingDetailModal: React.FC<BookingDetailModalProps> = ({
  bookingId,
  isOpen,
  onClose,
  onBookingUpdated,
  allowEdit = false,
  allowCancel = true,
}) => {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [canceling, setCanceling] = useState<boolean>(false);
  const [showConfirmCancel, setShowConfirmCancel] = useState<boolean>(false);

  // Fetch booking details
  useEffect(() => {
    if (isOpen && bookingId) {
      fetchBookingDetails();
    }
  }, [isOpen, bookingId]);

  const fetchBookingDetails = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await bookingService.getBooking(bookingId.toString());

      if (response.success && response.data) {
        setBooking(response.data as Booking);
      } else {
        setError('Failed to load booking details');
      }
    } catch (err) {
      console.error('Error fetching booking:', err);
      setError('Failed to load booking details');
    } finally {
      setLoading(false);
    }
  };

  // Handle cancel booking
  const handleCancelBooking = async () => {
    setCanceling(true);
    setError('');

    try {
      const response = await bookingService.cancelBooking(bookingId.toString());

      if (response.success) {
        // Close modal and notify parent
        setShowConfirmCancel(false);
        onClose();
        if (onBookingUpdated) {
          onBookingUpdated();
        }
      } else {
        setError(response.message || 'Failed to cancel booking');
      }
    } catch (err) {
      console.error('Error canceling booking:', err);
      setError('Failed to cancel booking');
    } finally {
      setCanceling(false);
    }
  };

  // Get status badge class
  const getStatusClass = (status: string): string => {
    switch (status.toLowerCase()) {
      case 'confirmed':
        return 'status-badge confirmed';
      case 'pending':
        return 'status-badge pending';
      case 'cancelled':
        return 'status-badge cancelled';
      case 'completed':
        return 'status-badge completed';
      default:
        return 'status-badge';
    }
  };

  // Check if booking can be cancelled
  const canCancel = () => {
    if (!booking) return false;
    return (
      allowCancel &&
      (booking.status === 'Pending' || booking.status === 'Confirmed')
    );
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header">
          <h2>Booking Details</h2>
          <button className="close-btn" onClick={onClose} aria-label="Close">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        {/* Modal Body */}
        <div className="modal-body">
          {loading ? (
            <div className="modal-loading">
              <div className="spinner-small"></div>
              <span>Loading booking details...</span>
            </div>
          ) : error ? (
            <div className="modal-error">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <span>{error}</span>
            </div>
          ) : booking ? (
            <>
              {/* Booking Info */}
              <div className="booking-info-grid">
                <div className="info-item">
                  <label>Booking ID</label>
                  <span className="value">#{booking.id}</span>
                </div>

                <div className="info-item">
                  <label>Status</label>
                  <div className={getStatusClass(booking.status)}>
                    {booking.status}
                  </div>
                </div>

                <div className="info-item full-width">
                  <label>Facility</label>
                  <span className="value">{booking.facility_name || `Facility #${booking.facility_id}`}</span>
                </div>

                <div className="info-item">
                  <label>Date</label>
                  <span className="value">{formatDateDisplay(booking.date)}</span>
                </div>

                <div className="info-item">
                  <label>Time Slot</label>
                  <span className="value">{formatTimeSlotDisplay(booking.time_slot)}</span>
                </div>

                {booking.notes && (
                  <div className="info-item full-width">
                    <label>Notes</label>
                    <span className="value">{booking.notes}</span>
                  </div>
                )}

                {booking.created_at && (
                  <div className="info-item">
                    <label>Booked On</label>
                    <span className="value">{new Date(booking.created_at).toLocaleDateString()}</span>
                  </div>
                )}

                {booking.updated_at && (
                  <div className="info-item">
                    <label>Last Updated</label>
                    <span className="value">{new Date(booking.updated_at).toLocaleDateString()}</span>
                  </div>
                )}
              </div>

              {/* Confirmation Dialog */}
              {showConfirmCancel && (
                <div className="confirm-cancel-box">
                  <p><strong>Are you sure you want to cancel this booking?</strong></p>
                  <p className="text-sm">This action cannot be undone.</p>
                  <div className="confirm-actions">
                    <button
                      onClick={() => setShowConfirmCancel(false)}
                      className="btn-secondary"
                      disabled={canceling}
                    >
                      No, Keep It
                    </button>
                    <button
                      onClick={handleCancelBooking}
                      className="btn-danger"
                      disabled={canceling}
                    >
                      {canceling ? 'Canceling...' : 'Yes, Cancel Booking'}
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>

        {/* Modal Footer */}
        {booking && !showConfirmCancel && (
          <div className="modal-footer">
            <button onClick={onClose} className="btn-secondary">
              Close
            </button>

            {canCancel() && (
              <button
                onClick={() => setShowConfirmCancel(true)}
                className="btn-danger"
              >
                Cancel Booking
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingDetailModal;
