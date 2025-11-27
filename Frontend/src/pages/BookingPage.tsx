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

interface Filters {
  rating: string;
  amenities: string[];
  availableToday: boolean;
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
  const [filters, setFilters] = useState<Filters>({
    rating: 'any',
    amenities: [],
    availableToday: false
  });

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

  const availableAmenities = [
    'Floodlights', 'Washrooms', 'Spectator Seating', 'Parking',
    'Equipment Rental', 'First Aid', 'Scoreboard', 'Changing Rooms'
  ];

  // Filter facilities based on current filters
  const filteredFacilities = facilities.filter(facility => {
    // Rating filter
    if (filters.rating !== 'any') {
      const minRating = Number.parseFloat(filters.rating);
      if (!facility.rating || facility.rating < minRating) return false;
    }

    // Amenities filter
    if (filters.amenities.length > 0) {
      if (!facility.amenities || 
          !filters.amenities.every(amenity => facility.amenities!.includes(amenity))) {
        return false;
      }
    }

    // Available today filter
    if (filters.availableToday && !facility.is_available) {
      return false;
    }

    return true;
  });

  const handleAmenityToggle = (amenity: string) => {
    setFilters(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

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
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            
            {/* Filters Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm p-6 sticky top-6">
                <div className="flex items-center mb-6">
                  <FeatherIcon icon="filter" className="h-5 w-5 mr-2" />
                  <h2 className="text-lg font-semibold">Filters</h2>
                </div>

                {/* Rating Filter */}
                <div className="mb-6">
                  <h3 className="font-medium text-gray-900 mb-3">Minimum Rating</h3>
                  <div className="space-y-2">
                    {[
                      { value: 'any', label: 'Any rating' },
                      { value: '4.5', label: '4.5+ stars' },
                      { value: '4', label: '4+ stars' },
                      { value: '3.5', label: '3.5+ stars' }
                    ].map((option) => (
                      <label key={option.value} className="flex items-center">
                        <input
                          type="radio"
                          name="rating"
                          value={option.value}
                          checked={filters.rating === option.value}
                          onChange={(e) => setFilters(prev => ({ ...prev, rating: e.target.value }))}
                          className="text-indigo-600 focus:ring-indigo-500 border-gray-300"
                        />
                        <span className="ml-2 text-sm text-gray-700">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Amenities Filter */}
                <div className="mb-6">
                  <h3 className="font-medium text-gray-900 mb-3">Amenities</h3>
                  <div className="space-y-2">
                    {availableAmenities.map((amenity) => (
                      <label key={amenity} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={filters.amenities.includes(amenity)}
                          onChange={() => handleAmenityToggle(amenity)}
                          className="text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm text-gray-700">{amenity}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Availability Filter */}
                <div>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={filters.availableToday}
                      onChange={(e) => setFilters(prev => ({ ...prev, availableToday: e.target.checked }))}
                      className="text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-700">Available Today</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Grounds Grid */}
            <div className="lg:col-span-3">
              {fetchLoading ? (
                <div className="text-center py-12">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                  <p className="mt-4 text-gray-600">Loading facilities...</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredFacilities.map((facility) => (
                  <div 
                    key={facility.id} 
                    className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => handleFacilitySelect(facility)}
                  >
                    <div className="relative">
                      <img 
                        src={facility.image_url} 
                        alt={facility.name}
                        className="w-full h-48 object-cover"
                      />
                      {!facility.is_available && (
                        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                          <span className="text-white font-semibold">Currently Unavailable</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{facility.name}</h3>
                        {facility.rating && (
                          <div className="flex items-center">
                            <FeatherIcon icon="star" className="h-4 w-4 text-green-500 mr-1" />
                            <span className="text-sm font-semibold text-green-600">{facility.rating}</span>
                            <span className="text-sm text-gray-500 ml-1">({facility.reviews_count})</span>
                          </div>
                        )}
                      </div>
                      
                      <p className="text-gray-600 text-sm mb-3">{facility.location}</p>
                      
                      {facility.open_time && facility.close_time && (
                        <div className="flex items-center mb-3">
                          <FeatherIcon icon="clock" className="h-4 w-4 mr-2 text-indigo-500" />
                          <span className="text-sm text-gray-600">
                            {facility.open_time} - {facility.close_time}
                          </span>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-sm text-gray-500">Capacity: {facility.capacity} players</span>
                        <div className="flex items-center">
                          <FeatherIcon icon="users" className="h-4 w-4 mr-1 text-gray-400" />
                          <span className="text-sm text-gray-600">{facility.capacity}</span>
                        </div>
                      </div>
                      
                      {facility.amenities && facility.amenities.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-4">
                          {facility.amenities.slice(0, 3).map((amenity, index) => (
                            <span
                              key={index}
                              className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700"
                            >
                              <FeatherIcon icon="check" className="h-3 w-3 mr-1 text-green-500" />
                              {amenity}
                            </span>
                          ))}
                          {facility.amenities.length > 3 && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700">
                              +{facility.amenities.length - 3} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                    ))}
                  </div>
                  
                  {filteredFacilities.length === 0 && !fetchLoading && (
                    <div className="text-center py-12">
                      <FeatherIcon icon="search" className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No grounds found</h3>
                      <p className="text-gray-500">Try adjusting your filters to see more results.</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Facility Detail Modal */}
      {selectedFacility && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true" onClick={() => setSelectedFacility(null)}>
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>

            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-2xl font-bold text-gray-900">{selectedFacility?.name || ''}</h3>
                  <button
                    onClick={() => setSelectedFacility(null)}
                    className="bg-white rounded-md text-gray-400 hover:text-gray-600"
                  >
                    <FeatherIcon icon="x" className="h-6 w-6" />
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Image Gallery */}
                  <div className="space-y-4">
                    <img
                      src={currentImage || selectedFacility?.image_url || ''}
                      alt={selectedFacility?.name || ''}
                      className="w-full h-64 object-cover rounded-lg"
                    />
                    <div className="grid grid-cols-4 gap-2">
                      {selectedFacility.images?.slice(0, 4).map((image: string, index: number) => (
                        <img
                          key={index}
                          src={image}
                          alt={`${selectedFacility?.name || ''} view ${index + 1}`}
                          className={`w-full h-16 object-cover rounded cursor-pointer ${
                            (currentImage || selectedFacility?.image_url) === image ? 'ring-2 ring-indigo-500' : ''
                          }`}
                          onClick={() => handleImageSwap(image)}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Facility Details */}
                  <div className="space-y-4">
                    {selectedFacility?.rating && (
                      <div className="flex items-center">
                        <FeatherIcon icon="star" className="h-5 w-5 text-yellow-500 mr-1" />
                        <span className="font-semibold text-gray-900">{selectedFacility?.rating}</span>
                        <span className="text-gray-500 ml-1">({selectedFacility?.reviews_count} reviews)</span>
                      </div>
                    )}

                    <div className="flex items-center text-gray-600">
                      <FeatherIcon icon="map-pin" className="h-5 w-5 mr-2" />
                      <span>{selectedFacility?.location}</span>
                    </div>

                    <div className="flex items-center text-gray-600">
                      <FeatherIcon icon="users" className="h-5 w-5 mr-2" />
                      <span>Capacity: {selectedFacility?.capacity} players</span>
                    </div>

                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Amenities</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedFacility?.amenities?.map((amenity: string, index: number) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800"
                          >
                            <FeatherIcon icon="check" className="h-4 w-4 mr-1" />
                            {amenity}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Availability</h4>
                      <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
                        selectedFacility?.is_available 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        <FeatherIcon 
                          icon={selectedFacility?.is_available ? 'check-circle' : 'x-circle'} 
                          className="h-4 w-4 mr-1" 
                        />
                        {selectedFacility?.is_available ? 'Available' : 'Unavailable'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  onClick={() => {
                    if (selectedFacility) {
                      handleBookNow(selectedFacility);
                    }
                  }}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Book Now
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFacility(null)}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </UserLayout>
  );
};

export default BookingPage;
