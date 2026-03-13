import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import '../../styles/user-layout.css';

interface UserLayoutProps {
  children: React.ReactNode;
}

const UserLayout: React.FC<UserLayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    return localStorage.getItem('user_sidebar_collapsed') === 'true';
  });
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  
  const menuItems = [
    { id: 'dashboard', icon: 'home', label: 'Dashboard', path: '/user-dashboard' },
    { id: 'booking', icon: 'search', label: 'Browse Ground', path: '/booking' },
    { id: 'book-now', icon: 'calendar-plus', label: 'Book Now', path: '/book-now' },
    { id: 'my-bookings', icon: 'calendar-check', label: 'My Bookings', path: '/my-bookings' },
    { id: 'history', icon: 'history', label: 'History', path: '/history' },
    { id: 'profile', icon: 'user', label: 'Profile', path: '/profile' }
  ];

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const handleConfirmLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const handleSidebarToggle = () => {
    setIsSidebarCollapsed((prev) => {
      const nextValue = !prev;
      localStorage.setItem('user_sidebar_collapsed', String(nextValue));
      return nextValue;
    });
  };

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!showLogoutConfirm) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowLogoutConfirm(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showLogoutConfirm]);

  return (
    <div className="user-layout">
      {/* Sidebar */}
      <aside className={`user-sidebar ${isSidebarCollapsed ? 'collapsed' : ''} ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
        {/* Brand */}
        <div className="sidebar-brand">
          <button
            type="button"
            className="sidebar-menu-button"
            onClick={handleSidebarToggle}
            aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={isSidebarCollapsed ? 'Show menu labels' : 'Hide menu labels'}
          >
            <i className="fas fa-bars"></i>
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="sidebar-nav">
          <div className="nav-section">
            <div className="nav-section-title">Menu</div>
            {menuItems.map((item) => (
              <button
                key={item.id}
                className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
                onClick={() => navigate(item.path)}
              >
                <i className={`fas fa-${item.icon} nav-icon`}></i>
                <span className="nav-label">{item.label}</span>
              </button>
            ))}
          </div>

          <div className="nav-section">
            <div className="nav-section-title">Account</div>
            <button className="nav-item logout" onClick={handleLogout}>
              <i className="fas fa-sign-out-alt nav-icon"></i>
              <span className="nav-label">Logout</span>
            </button>
          </div>
        </nav>

      </aside>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="mobile-overlay" 
          onClick={() => setIsMobileMenuOpen(false)}
        ></div>
      )}

      {showLogoutConfirm && (
        <div className="logout-modal-overlay" onClick={() => setShowLogoutConfirm(false)}>
          <div
            className="logout-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-modal-title"
          >
            <h2 id="logout-modal-title" className="logout-modal-title">
              Confirm Logout
            </h2>
            <p className="logout-modal-message">
              You are about to sign out of your account. You will need to log in again to access your bookings and profile.
            </p>
            <div className="logout-modal-actions">
              <button
                type="button"
                className="logout-modal-button logout-modal-button-secondary"
                onClick={() => setShowLogoutConfirm(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="logout-modal-button logout-modal-button-primary"
                onClick={handleConfirmLogout}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="user-main">
        {/* Mobile Menu Toggle - Only for Mobile */}
        <button 
          className="mobile-menu-toggle-standalone"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          <i className="fas fa-bars"></i>
        </button>

        {/* Page Content */}
        <main className="user-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default UserLayout;
