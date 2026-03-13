import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import UserLayout from '../components/user/UserLayout';
import FeatherIcon from '../components/common/FeatherIcon';
import CalendarIntegration from '../components/booking/CalendarIntegration';
import bookingService from '../services/bookingService';
import facilityService from '../services/facilityService';
import '../styles/user-dashboard.css';

interface Facility {
  id: string;
  name: string;
  type: string;
  capacity: number;
  description?: string;
  location?: string;
  college?: string;
  open_time?: string;
  close_time?: string;
  rating?: number;
  reviews_count?: number;
  amenities?: string[];
  is_available?: boolean;
  status?: string;
  image_url?: string;
  images?: string[];
}

const BookNowPage: React.FC = () => {
  const navigate = useNavigate();
  
  // Get actual user info from localStorage
  const userRole = localStorage.getItem('role') || 'user';
  
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(null);
  const [showBookingCalendar, setShowBookingCalendar] = useState<Facility | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [fetchLoading, setFetchLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  // Fetch facilities from API
  useEffect(() => {
    const fetchFacilities = async () => {
      try {
        setFetchLoading(true);
        const response = await facilityService.getAllFacilities();
        if (response.success && Array.isArray(response.data)) {
          setFacilities(response.data.map(f => ({
            ...f,
            id: String(f.id)
          })));
        }
      } catch (err) {
        console.error('Error fetching facilities:', err);
      } finally {
        setFetchLoading(false);
      }
    };

    fetchFacilities();
  }, []);

  const handleFacilitySelect = (facility: Facility) => {
    setShowBookingCalendar(facility);
    setSelectedFacility(facility);
  };

  const handleBackToFacilities = () => {
    setSelectedFacility(null);
    setShowBookingCalendar(null);
    setError('');
    setSuccess('');
  };

  // Handle slot selection from calendar
  const handleSlotSelection = async (date: string, timeSlot: string) => {
    // CRITICAL: Prevent admin from making bookings
    if (userRole === 'admin') {
      setError('Administrators cannot make bookings. Only regular users can book facilities.');
      return;
    }

    if (!showBookingCalendar) {
      setError('No facility selected.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const result = await bookingService.createBooking({
        facility_id: Number.parseInt(showBookingCalendar.id, 10),
        date: date,
        time_slot: timeSlot,
        notes: ''
      });
      
      if (result.success) {
        setSuccess(`Booking request submitted successfully! Your booking for ${showBookingCalendar.name} on ${date} at ${timeSlot} is pending admin approval.`);
        
        setTimeout(() => {
          navigate('/my-bookings');
        }, 3000);
      } else {
        setError(result.message || 'Failed to create booking. Please try again.');
      }
      
    } catch (error) {
      console.error('Booking error:', error);
      setError('Failed to create booking. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  // Full-page calendar view when a facility is selected
  if (selectedFacility) {
    return (
      <UserLayout>
        <div className="dashboard-container">
          <div className="dashboard-page">

            {/* Alerts */}
            {error && (
              <div className="alert alert-error fade-in">
                <div className="alert-icon"><i className="fas fa-exclamation-circle"></i></div>
                <div className="alert-content"><p className="alert-message">{error}</p></div>
              </div>
            )}
            {success && (
              <div className="alert alert-success fade-in">
                <div className="alert-icon"><i className="fas fa-check-circle"></i></div>
                <div className="alert-content"><p className="alert-message">{success}</p></div>
              </div>
            )}
            {loading && (
              <div className="alert alert-info fade-in">
                <div className="alert-icon"><i className="fas fa-spinner fa-spin"></i></div>
                <div className="alert-content"><p className="alert-message">Processing your booking...</p></div>
              </div>
            )}

            {/* Full-page calendar */}
            <div className="book-now-fullpage-calendar fade-in">
              <div className="book-now-fullpage-header">
                <div className="book-now-fullpage-title-group">
                  <h1 className="book-now-fullpage-title">Book {selectedFacility.name}</h1>
                  <p className="book-now-fullpage-subtitle">{selectedFacility.location}</p>
                </div>
              </div>
              <CalendarIntegration
                facilityId={Number.parseInt(selectedFacility.id, 10)}
                facilityName={selectedFacility.name}
                facility={selectedFacility}
                onSlotSelect={handleSlotSelection}
                onBack={handleBackToFacilities}
              />
            </div>

          </div>
        </div>
      </UserLayout>
    );
  }

  // Facility selection grid
  return (
    <UserLayout>
      <div className="dashboard-container">
        <div className="dashboard-page">

          {/* Page Header */}
          <div className="section-header fade-in">
            <h1 className="section-title">
              <i className="fas fa-calendar-plus"></i>
              Book Now
            </h1>
            <p className="section-subtitle">Select a facility to view its booking calendar</p>
          </div>

          {fetchLoading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p className="loading-text">Loading facilities...</p>
            </div>
          ) : facilities.length === 0 ? (
            <div className="empty-state fade-in">
              <div className="empty-state-icon"><i className="fas fa-building"></i></div>
              <h3 className="empty-state-title">No facilities available</h3>
              <p className="empty-state-description">No facilities are available for booking at the moment.</p>
            </div>
          ) : (
            <div className="book-now-grid fade-in">
              {facilities.map((facility) => (
                <div
                  key={facility.id}
                  className={`book-now-facility-card${!facility.is_available ? ' unavailable' : ''}`}
                  onClick={() => facility.is_available && handleFacilitySelect(facility)}
                >
                  <div className="book-now-card-image">
                    <img
                      src={facility.image_url || 'https://via.placeholder.com/400x200?text=No+Image'}
                      alt={facility.name}
                    />
                    <span className={`book-now-card-badge${facility.is_available ? ' available' : ' unavailable-badge'}`}>
                      {facility.is_available ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                  <div className="book-now-card-body">
                    <h3 className="book-now-card-title">{facility.name}</h3>
                    <p className="book-now-card-meta">
                      <i className="fas fa-map-marker-alt"></i>
                      {facility.location || 'Location not specified'}
                    </p>
                    {facility.open_time && facility.close_time && (
                      <p className="book-now-card-meta">
                        <i className="fas fa-clock"></i>
                        {facility.open_time} – {facility.close_time}
                      </p>
                    )}
                    <button
                      className={`book-now-select-btn${!facility.is_available ? ' disabled' : ''}`}
                      disabled={!facility.is_available}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (facility.is_available) handleFacilitySelect(facility);
                      }}
                    >
                      <i className="fas fa-calendar-check"></i>
                      {facility.is_available ? 'Select & Book' : 'Unavailable'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </div>
    </UserLayout>
  );
};

export default BookNowPage;
