import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/common/Header';
import FeatherIcon from '../components/common/FeatherIcon';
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
}

const BrowseGroundsPage: React.FC = () => {
  const navigate = useNavigate();
  const isLoggedIn = !!localStorage.getItem('token');
  const userName = localStorage.getItem('user_name') || 'Guest';
  const userEmail = localStorage.getItem('user_email') || '';
  const user = { 
    name: userName, 
    email: userEmail, 
    avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=4f46e5&color=fff`,
    isLoggedIn: isLoggedIn 
  };
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [filteredFacilities, setFilteredFacilities] = useState<Facility[]>([]);
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(null);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    rating: 'any',
    amenities: [] as string[],
    availableToday: false
  });

  // Available amenities for filtering
  const availableAmenities = [
    'Floodlights', 'Parking', 'Washrooms', 'Equipment Rental', 
    'Spectator Seating', 'First Aid'
  ];

  // Fetch facilities from API
  useEffect(() => {
    const fetchFacilities = async () => {
      try {
        setLoading(true);
        const response = await facilityService.getAllFacilities();
        if (response.success && Array.isArray(response.data)) {
          setFacilities(response.data.map(f => ({
            ...f,
            id: String(f.id)
          })));
        } else {
          setError('Failed to load facilities');
        }
      } catch (err) {
        console.error('Error fetching facilities:', err);
        setError('Failed to load facilities');
      } finally {
        setLoading(false);
      }
    };

    fetchFacilities();
  }, []);

  useEffect(() => {
    // Apply filters
    let filtered = facilities;

    // Rating filter
    if (filters.rating !== 'any') {
      const minRating = parseFloat(filters.rating);
      filtered = filtered.filter(facility => (facility.rating || 0) >= minRating);
    }

    // Amenities filter
    if (filters.amenities.length > 0) {
      filtered = filtered.filter(facility => 
        filters.amenities.every(amenity => 
          facility.amenities?.includes(amenity)
        )
      );
    }

    // Available today filter
    if (filters.availableToday) {
      filtered = filtered.filter(facility => facility.is_available === true);
    }

    setFilteredFacilities(filtered);
  }, [filters, facilities]);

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
    setSelectedImage(facility.image_url || ''); // Set the main image when facility is selected
  };

  const handleBackToGrounds = () => {
    setSelectedFacility(null);
    setSelectedImage(''); // Reset selected image
  };

  const handleImageSwap = (imageUrl: string) => {
    setSelectedImage(imageUrl);
  };

  if (selectedFacility) {
    // Ground Detail View
    return (
      <>
        <Header currentPage="browse-grounds" isLoggedIn={true} user={user} type="dashboard" />
        
        <div className="min-h-screen bg-gray-50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            
            {/* Ground Details - Full Width */}
            <div className="space-y-6">
              
              {/* Ground Images */}
              <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                <div className="aspect-w-16 aspect-h-9">
                  <img 
                    src={selectedImage || selectedFacility.image_url} 
                    alt={selectedFacility.name}
                    className="w-full h-64 object-cover"
                  />
                </div>
                
                {/* Thumbnail images with swap functionality */}
                <div className="p-4">
                  <div className="grid grid-cols-3 gap-4">
                    <img 
                      src={selectedFacility.image_url} 
                      alt="View 1" 
                      className={`w-full h-20 object-cover rounded cursor-pointer transition-all hover:opacity-75 ${
                        (selectedImage || selectedFacility.image_url) === selectedFacility.image_url 
                          ? 'ring-2 ring-indigo-500 ring-offset-2' 
                          : ''
                      }`}
                      onClick={() => handleImageSwap(selectedFacility.image_url || '')}
                    />
                    <img 
                      src="https://images.unsplash.com/photo-1551698618-1dfe5d97d256?q=80&w=400&auto=format&fit=crop" 
                      alt="View 2" 
                      className={`w-full h-20 object-cover rounded cursor-pointer transition-all hover:opacity-75 ${
                        selectedImage === "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?q=80&w=400&auto=format&fit=crop"
                          ? 'ring-2 ring-indigo-500 ring-offset-2' 
                          : ''
                      }`}
                      onClick={() => handleImageSwap("https://images.unsplash.com/photo-1551698618-1dfe5d97d256?q=80&w=400&auto=format&fit=crop")}
                    />
                    <img 
                      src="https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=400&auto=format&fit=crop" 
                      alt="View 3" 
                      className={`w-full h-20 object-cover rounded cursor-pointer transition-all hover:opacity-75 ${
                        selectedImage === "https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=400&auto=format&fit=crop"
                          ? 'ring-2 ring-indigo-500 ring-offset-2' 
                          : ''
                      }`}
                      onClick={() => handleImageSwap("https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=400&auto=format&fit=crop")}
                    />
                  </div>
                </div>
              </div>

              {/* Ground Information */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900">{selectedFacility.name}</h1>
                    <div className="flex items-center mt-2 text-gray-600">
                      <FeatherIcon icon="map-pin" className="h-4 w-4 mr-1" />
                      <span>{selectedFacility.location}</span>
                    </div>
                    <div className="flex items-center mt-2">
                      <FeatherIcon icon="star" className="h-4 w-4 text-green-500 mr-1" />
                      <span className="font-semibold text-green-600">{selectedFacility.rating}</span>
                      <span className="text-gray-600 ml-1">({selectedFacility.reviews_count} reviews)</span>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">About</h3>
                  <p className="text-gray-600">{selectedFacility.description}</p>
                </div>

                <div className="border-t pt-6 mt-6">
                  <h3 className="text-lg font-semibold mb-4">Amenities</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {selectedFacility.amenities?.map((amenity, index) => (
                      <div key={index} className="flex items-center">
                        <FeatherIcon icon="check-circle" className="h-4 w-4 text-green-500 mr-2" />
                        <span className="text-gray-700">{amenity}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t pt-6 mt-6">
                  <h3 className="text-lg font-semibold mb-4">Rules</h3>
                  <ul className="space-y-2 text-gray-600">
                    <li className="flex items-start">
                      <span className="text-gray-400 mr-2">•</span>
                      <span>No smoking on ground</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-gray-400 mr-2">•</span>
                      <span>Proper sports shoes required</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-gray-400 mr-2">•</span>
                      <span>Maximum {selectedFacility.capacity} players allowed</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-gray-400 mr-2">•</span>
                      <span>Booking time: 30 minutes before - ensure arrival</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-gray-400 mr-2">•</span>
                      <span>Equipment must be returned in good condition</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-gray-400 mr-2">•</span>
                      <span>No external equipment allowed without permission</span>
                    </li>
                  </ul>
                </div>

                {/* Book Now Button */}
                <div className="border-t pt-6 mt-6">
                  <button
                    onClick={() => {
                      if (!isLoggedIn) {
                        alert('Please login to book this facility');
                        navigate('/login');
                      } else {
                        navigate('/booking');
                      }
                    }}
                    className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 transition-colors flex items-center justify-center"
                  >
                    <FeatherIcon icon="calendar" className="mr-2 h-5 w-5" />
                    {isLoggedIn ? 'Book Now' : 'Login to Book'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Browse Grounds List View
  return (
    <>
      <Header currentPage="browse-grounds" isLoggedIn={true} user={user} type="dashboard" />
      
      <div className="dashboard-container">
        <div className="dashboard-page">
          
          {/* Page Header */}
          <div className="section-header fade-in">
            <h1 className="section-title">
              <i className="fas fa-search"></i>
              Browse Ground
            </h1>
            <p className="section-subtitle">Find the perfect facility for your next game</p>
          </div>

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
              {loading ? (
                <div className="text-center py-12">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                  <p className="mt-4 text-gray-600">Loading facilities...</p>
                </div>
              ) : error ? (
                <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                  <p className="text-red-600">{error}</p>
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
                  
                  {filteredFacilities.length === 0 && (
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
    </>
  );
};export default BrowseGroundsPage;
