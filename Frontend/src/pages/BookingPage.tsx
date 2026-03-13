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
  features?: string | string[];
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

const BookingPage: React.FC = () => {
  const navigate = useNavigate();
  
  // Get actual user info from localStorage
  const userName = localStorage.getItem('user_name') || '';
  const userEmail = localStorage.getItem('user_email') || '';
  const userRole = localStorage.getItem('role') || 'user';
  
  const user = { 
    name: userName, 
    email: userEmail, 
    avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=4f46e5&color=fff`,
    isLoggedIn: true 
  };
  
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(null);
  const [currentImage, setCurrentImage] = useState<string>('');
  const [showBookingCalendar, setShowBookingCalendar] = useState<Facility | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [fetchLoading, setFetchLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  const parseFeatures = (features?: string | string[]): string[] => {
    if (!features) return [];
    if (Array.isArray(features)) {
      return features.map((item) => item.trim()).filter(Boolean);
    }

    return features
      .split(/[\n,]/)
      .map((item) => item.trim())
      .filter(Boolean);
  };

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
    setSelectedFacility(facility);
    setCurrentImage(facility.image_url || '');
  };

  const handleImageSwap = (imageUrl: string) => {
    setCurrentImage(imageUrl);
  };

  const handleBookNow = (facility: Facility) => {
    setShowBookingCalendar(facility);
    setSelectedFacility(null);
  };

  const handleBackToGrounds = () => {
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
          navigate('/history');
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

  // Show booking calendar for selected facility
  if (showBookingCalendar) {
    return (
      <UserLayout>
        <main className="py-6">
          <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
            <div className="px-4 py-6 sm:px-0">
              
              {/* Facility Header */}
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Book {showBookingCalendar.name}</h1>
                <p className="text-gray-600 mt-1">{showBookingCalendar.location}</p>
              </div>

              {error && (
                <div className="mb-4 rounded-md bg-red-50 p-4" data-aos="fade-down">
                  <div className="flex">
                    <FeatherIcon icon="alert-circle" className="h-5 w-5 text-red-400" />
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-red-800">{error}</h3>
                    </div>
                  </div>
                </div>
              )}

              {success && (
                <div className="mb-4 rounded-md bg-green-50 p-4" data-aos="fade-down">
                  <div className="flex">
                    <FeatherIcon icon="check-circle" className="h-5 w-5 text-green-400" />
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-green-800">{success}</h3>
                    </div>
                  </div>
                </div>
              )}

              {loading && (
                <div className="mb-4 rounded-md bg-blue-50 p-4" data-aos="fade-down">
                  <div className="flex">
                    <FeatherIcon icon="loader" className="h-5 w-5 text-blue-400 animate-spin" />
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-blue-800">Processing your booking...</h3>
                    </div>
                  </div>
                </div>
              )}

              {/* Calendar Integration Component */}
              <CalendarIntegration
                facilityId={Number.parseInt(showBookingCalendar.id, 10)}
                facilityName={showBookingCalendar.name}
                facility={showBookingCalendar}
                onSlotSelect={handleSlotSelection}
                onBack={handleBackToGrounds}
              />
            </div>
          </div>
        </main>
      </UserLayout>
    );
  }

  return (
    <UserLayout>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          
          {/* Page Title */}
          {!selectedFacility && (
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-gray-900">Browse Ground</h1>
            </div>
          )}

          {/* Grounds Grid - Only show when no facility is selected */}
          {!selectedFacility && (
              fetchLoading ? (
                <div className="text-center py-12">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                  <p className="mt-4 text-gray-600">Loading facilities...</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
                    {facilities.map((facility) => (
                      <div 
                        key={facility.id} 
                        className="group bg-white rounded-xl shadow-xl overflow-hidden hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer transform"
                        onClick={() => handleFacilitySelect(facility)}
                      >
                        <div className="relative h-80">
                          <img 
                            src={facility.image_url || '/ground.jpg'} 
                            alt={facility.name}
                            className="w-full h-full object-cover"
                          />
                          
                          {/* Gradient Overlay */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-80"></div>
                          
                          {/* Content Overlay */}
                          <div className="absolute inset-0 p-6 flex flex-col justify-end text-white">
                            <div className="flex items-start justify-between mb-3">
                              <h3 className="text-2xl font-bold drop-shadow-lg">{facility.name}</h3>
                              {facility.rating && (
                                <div className="flex items-center bg-green-500 px-3 py-1 rounded-full">
                                  <FeatherIcon icon="star" className="h-4 w-4 mr-1" />
                                  <span className="text-sm font-bold">{facility.rating}</span>
                                  <span className="text-xs ml-1">({facility.reviews_count})</span>
                                </div>
                              )}
                            </div>
                            
                            <p className="text-white text-base mb-2 drop-shadow-md">{facility.type}</p>
                            
                            <div className="flex items-center text-white/90 text-sm mb-4 drop-shadow-md">
                              <div style={{ color: '#4467da' }}>
                                <FeatherIcon icon="map-pin" className="h-4 w-4 mr-2" />
                              </div>
                              <span>{facility.college || 'College of Science and Technology'}</span>
                            </div>
                            
                            {!facility.is_available && (
                              <div className="bg-red-500 text-white px-4 py-2 rounded-lg font-semibold inline-block w-fit">
                                Currently Unavailable
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {facilities.length === 0 && !fetchLoading && (
                    <div className="text-center py-12">
                      <FeatherIcon icon="search" className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No grounds found</h3>
                      <p className="text-gray-500">No facilities are currently available.</p>
                    </div>
                  )}
                </>
              )
          )}

          {/* Facility Details - Full Page View */}
          {selectedFacility && (
            <div className="animate-fade-in">
              {/* Back Button */}
              <div className="mb-6">
                <button
                  onClick={() => setSelectedFacility(null)}
                  className="flex items-center font-medium transition-colors"
                  style={{ color: '#4467da' }}
                >
                  <FeatherIcon icon="arrow-left" className="h-5 w-5 mr-2" />
                  Back to Browse Ground
                </button>
              </div>

              <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
                  {/* Left Column - Images */}
                  <div>
                    {/* Main Image */}
                    <div className="mb-6">
                      <img
                        src={currentImage || selectedFacility.image_url || '/ground.jpg'}
                        alt={selectedFacility.name}
                        className="w-full h-96 object-cover rounded-lg shadow-md"
                      />
                    </div>
                  </div>

                  {/* Right Column - Details */}
                  <div className="space-y-6">
                    {/* Title */}
                    <div>
                      <h1 className="text-3xl font-bold text-gray-900 mb-2">{selectedFacility.name}</h1>
                      <p className="text-lg text-gray-600">{selectedFacility.type}</p>
                    </div>

                    {/* Location - College Name */}
                    <div className="border-t border-gray-200 pt-6">
                      <h4 className="text-lg font-bold text-gray-900 mb-3 flex items-center">
                        <div style={{ color: '#4467da' }}>
                          <FeatherIcon icon="map-pin" className="h-5 w-5 mr-2" />
                        </div>
                        Location
                      </h4>
                      <p className="text-base text-gray-700 font-medium">{selectedFacility.college || 'College of Science and Technology'}</p>
                      <p className="text-sm text-gray-500 mt-1">{selectedFacility.location || 'Outdoor Sports Area'}</p>
                    </div>

                    {/* Description */}
                    <div className="border-t border-gray-200 pt-6">
                      <h4 className="text-lg font-bold text-gray-900 mb-3">Description</h4>
                      <div className="space-y-3 text-base text-gray-700 leading-relaxed">
                        <p>
                          {selectedFacility.description || 'No description has been added for this facility yet.'}
                        </p>
                      </div>
                    </div>

                    {/* Operating Hours */}
                    <div className="border-t border-gray-200 pt-6">
                      <h4 className="text-lg font-bold text-gray-900 mb-3 flex items-center">
                        <div style={{ color: '#4467da' }}>
                          <FeatherIcon icon="clock" className="h-5 w-5 mr-2" />
                        </div>
                        Operating Hours
                      </h4>
                      <div className="bg-gray-50 rounded-lg p-5">
                        <div className="flex justify-between items-center mb-3">
                          <span className="text-base font-medium text-gray-600">Opening Time:</span>
                          <span className="text-lg font-bold text-gray-900">{selectedFacility.open_time || '--'}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-base font-medium text-gray-600">Closing Time:</span>
                          <span className="text-lg font-bold text-gray-900">{selectedFacility.close_time || '--'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Key Features */}
                    <div className="border-t border-gray-200 pt-6">
                      <h4 className="text-lg font-bold text-gray-900 mb-4">Key Features</h4>
                      {parseFeatures(selectedFacility.features).length > 0 ? (
                        <div className="space-y-3">
                          {parseFeatures(selectedFacility.features).map((feature, index) => (
                            <div key={index} className="flex items-start">
                              <span className="text-base text-gray-700">- {feature}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-base text-gray-500">No key features have been added yet.</p>
                      )}
                    </div>

                    {/* Amenities/Facilities */}
                    {selectedFacility.amenities && selectedFacility.amenities.length > 0 && (
                      <div className="border-t border-gray-200 pt-6">
                        <h4 className="text-lg font-bold text-gray-900 mb-4">Additional Facilities</h4>
                        <div className="flex flex-wrap gap-2">
                          {selectedFacility.amenities.map((amenity: string, index: number) => (
                            <span
                              key={index}
                              className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-green-100 text-green-800"
                            >
                              <FeatherIcon icon="check" className="h-4 w-4 mr-1" />
                              {amenity}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Book Now Button */}
                    <div className="border-t border-gray-200 pt-6">
                      <button
                        onClick={() => handleBookNow(selectedFacility)}
                        disabled={!selectedFacility.is_available}
                        className={`w-full py-3 px-6 rounded-lg font-bold text-base text-white transition-all shadow-md ${
                          selectedFacility.is_available
                            ? 'hover:shadow-lg cursor-pointer'
                            : 'bg-gray-400 cursor-not-allowed'
                        }`}
                        style={selectedFacility.is_available ? { backgroundColor: '#4467da' } : {}}
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </UserLayout>
  );
};

export default BookingPage;
