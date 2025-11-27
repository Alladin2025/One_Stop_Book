import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import facilityService from '../services/facilityService';
import '../styles/grounds.css';

interface Ground {
  id: string;
  name: string;
  type: string;
  location: string;
  college: string;
  capacity: number;
  is_available: boolean;
  status: string;
  image_url?: string;
  description?: string;
}

const GroundsPage: React.FC = () => {
  const navigate = useNavigate();
  const [grounds, setGrounds] = useState<Ground[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const fetchGrounds = async () => {
      try {
        setLoading(true);
        setError('');
        
        const response = await facilityService.getAllFacilities();
        console.log('Facilities API Response:', response);
        
        if (response.success) {
          // Handle both single object and array responses
          let facilities: any[] = [];
          if (Array.isArray(response.data)) {
            facilities = response.data;
          } else if (response.data) {
            facilities = [response.data];
          }
          
          console.log('Total facilities fetched:', facilities.length);
          
          // Map and convert all facilities
          const mappedGrounds = facilities.map((facility: any) => ({
            id: String(facility.id),
            name: facility.name || 'Unnamed Ground',
            type: facility.type || 'Sports Ground',
            location: facility.location || 'Location not specified',
            college: facility.college || 'CST',
            capacity: facility.capacity || 0,
            is_available: facility.is_available !== false,
            status: facility.status || 'active',
            image_url: facility.image_url || 'https://images.unsplash.com/photo-1589487391730-58f20eb2c308?q=80&w=800&auto=format&fit=crop',
            description: facility.description || ''
          }));
          
          // Show all grounds (admin-added)
          console.log('Mapped grounds:', mappedGrounds);
          setGrounds(mappedGrounds);
          
          if (mappedGrounds.length === 0) {
            setError('No grounds have been added yet. Admin can add grounds from the admin panel.');
          }
        } else {
          console.error('API Error:', response.message);
          setError(response.message || 'Failed to load grounds');
        }
      } catch (err) {
        console.error('Error fetching grounds:', err);
        setError('Failed to connect to server. Please ensure the backend is running.');
      } finally {
        setLoading(false);
      }
    };

    fetchGrounds();
  }, []);

  const handleBookNow = (groundId: string) => {
    const isLoggedIn = !!localStorage.getItem('auth_token');
    if (isLoggedIn) {
      navigate('/booking');
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="grounds-page">
      {/* Navigation */}
      <nav className="grounds-nav">
        <div className="nav-container">
          <div className="nav-brand" onClick={() => navigate('/')}>
            <i className="fas fa-futbol"></i>
            <span>One Stop Book</span>
          </div>
          
          {/* Desktop Menu */}
          <div className="nav-menu desktop">
            <button onClick={() => navigate('/')} className="nav-link">Home</button>
            <button onClick={() => navigate('/grounds')} className="nav-link active">Grounds</button>
            <button onClick={() => navigate('/login')} className="nav-link">Login</button>
            <button onClick={() => navigate('/register')} className="nav-btn-primary">Sign Up</button>
          </div>

          {/* Mobile Menu Toggle */}
          <button className="mobile-menu-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            <i className={`fas fa-${mobileMenuOpen ? 'times' : 'bars'}`}></i>
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="nav-menu mobile">
            <button onClick={() => { navigate('/'); setMobileMenuOpen(false); }} className="nav-link-mobile">Home</button>
            <button onClick={() => { navigate('/grounds'); setMobileMenuOpen(false); }} className="nav-link-mobile active">Grounds</button>
            <button onClick={() => { navigate('/login'); setMobileMenuOpen(false); }} className="nav-link-mobile">Login</button>
            <button onClick={() => { navigate('/register'); setMobileMenuOpen(false); }} className="nav-btn-primary-mobile">Sign Up</button>
          </div>
        )}
      </nav>

      {/* Page Header */}
      <header className="grounds-header">
        <div className="header-content">
          <h1 className="header-title">Available Grounds</h1>
          <p className="header-subtitle">Browse our premium sports facilities and book your favorite ground</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="grounds-main">
        <div className="grounds-container">
          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading available grounds...</p>
            </div>
          ) : error ? (
            <div className="error-state">
              <i className="fas fa-exclamation-triangle"></i>
              <p>{error}</p>
            </div>
          ) : grounds.length === 0 ? (
            <div className="empty-state">
              <i className="fas fa-inbox"></i>
              <h3>No Available Grounds</h3>
              <p>Check back later for available facilities</p>
            </div>
          ) : (
            <div className="grounds-grid">
              {grounds.map((ground) => (
                <div key={ground.id} className="ground-card">
                  <div className="ground-image">
                    <img 
                      src={ground.image_url || 'https://images.unsplash.com/photo-1589487391730-58f20eb2c308?q=80&w=800&auto=format&fit=crop'} 
                      alt={ground.name}
                    />
                    {ground.is_available && ground.status === 'active' ? (
                      <span className="availability-badge available">
                        <i className="fas fa-check-circle"></i> Available
                      </span>
                    ) : (
                      <span className="availability-badge unavailable">
                        <i className="fas fa-times-circle"></i> Unavailable
                      </span>
                    )}
                  </div>
                  
                  <div className="ground-content">
                    <h3 className="ground-name">{ground.name}</h3>
                    <div className="ground-info">
                      <div className="info-item">
                        <i className="fas fa-map-marker-alt"></i>
                        <span>{ground.location}</span>
                      </div>
                      <div className="info-item">
                        <i className="fas fa-university"></i>
                        <span>{ground.college}</span>
                      </div>
                      <div className="info-item">
                        <i className="fas fa-users"></i>
                        <span>Capacity: {ground.capacity}</span>
                      </div>
                      <div className="info-item">
                        <i className="fas fa-tag"></i>
                        <span>{ground.type}</span>
                      </div>
                    </div>
                    
                    {ground.description && (
                      <p className="ground-description">{ground.description}</p>
                    )}
                    
                    <button 
                      onClick={() => handleBookNow(ground.id)}
                      className="book-btn"
                    >
                      <i className="fas fa-calendar-alt"></i>
                      Book Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="grounds-footer">
        <p>&copy; 2025 One Stop Book. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default GroundsPage;
