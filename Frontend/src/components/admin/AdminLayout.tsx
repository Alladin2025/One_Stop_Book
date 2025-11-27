import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Home, 
  MapPin, 
  Users, 
  Calendar, 
  LogOut,
  Menu,
  X,
  Tool
} from 'react-feather';
import '../../styles/admin.css';

interface AdminLayoutProps {
  children: React.ReactNode;
  currentPage: string;
  onLogout: () => void;
  pageTitle: string;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ 
  children, 
  currentPage, 
  onLogout,
  pageTitle 
}) => {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [adminName, setAdminName] = useState('Admin');

  useEffect(() => {
    const name = localStorage.getItem('user_name');
    if (name) {
      setAdminName(name);
    }
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleNavigation = (path: string) => {
    navigate(path);
    setSidebarOpen(false); // Close sidebar on mobile after navigation
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <div className="admin-panel">
      <div className="admin-layout">
        {/* Sidebar */}
        <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="admin-sidebar-header">
            <div className="admin-sidebar-logo">
              <div className="admin-sidebar-logo-icon">
                <MapPin size={24} />
              </div>
              <span>OneStop Admin</span>
            </div>
          </div>

          <nav className="admin-sidebar-nav">
            <div className="admin-sidebar-nav-section">
              <div className="admin-sidebar-nav-title">Main Menu</div>
              <button
                className={`admin-sidebar-nav-item ${currentPage === 'admin-dashboard' ? 'active' : ''}`}
                onClick={() => handleNavigation('/admin')}
              >
                <Home className="admin-sidebar-nav-icon" size={20} />
                <span>Dashboard</span>
              </button>
              <button
                className={`admin-sidebar-nav-item ${currentPage === 'admin-grounds' ? 'active' : ''}`}
                onClick={() => handleNavigation('/admin/facilities')}
              >
                <MapPin className="admin-sidebar-nav-icon" size={20} />
                <span>Facilities</span>
              </button>
              <button
                className={`admin-sidebar-nav-item ${currentPage === 'admin-users' ? 'active' : ''}`}
                onClick={() => handleNavigation('/admin/users')}
              >
                <Users className="admin-sidebar-nav-icon" size={20} />
                <span>Users</span>
              </button>
              <button
                className={`admin-sidebar-nav-item ${currentPage === 'admin-bookings' ? 'active' : ''}`}
                onClick={() => handleNavigation('/admin/bookings')}
              >
                <Calendar className="admin-sidebar-nav-icon" size={20} />
                <span>Bookings</span>
              </button>
              <button
                className={`admin-sidebar-nav-item ${currentPage === 'admin-maintenance' ? 'active' : ''}`}
                onClick={() => handleNavigation('/admin/maintenance')}
              >
                <Tool className="admin-sidebar-nav-icon" size={20} />
                <span>Maintenance</span>
              </button>
            </div>

            <div className="admin-sidebar-nav-section" style={{ marginTop: 'auto', paddingTop: '2rem' }}>
              <div className="admin-sidebar-nav-title">Account</div>
              <button className="admin-sidebar-nav-item" onClick={onLogout}>
                <LogOut className="admin-sidebar-nav-icon" size={20} />
                <span>Logout</span>
              </button>
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <div className="admin-main-content">
          {/* Top Navbar */}
          <div className="admin-navbar">
            <div className="admin-navbar-content">
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <button className="admin-menu-toggle" onClick={toggleSidebar}>
                  {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
                <h1 className="admin-navbar-title">{pageTitle}</h1>
              </div>
              
              <div className="admin-navbar-actions">
                <div className="admin-navbar-user">
                  <div className="admin-navbar-avatar">
                    {getInitials(adminName)}
                  </div>
                  <div className="admin-navbar-user-info">
                    <div className="admin-navbar-user-name">{adminName}</div>
                    <div className="admin-navbar-user-role">Administrator</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Page Content */}
          <div className="admin-content">
            {children}
          </div>
        </div>
      </div>

      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            zIndex: 999,
            display: window.innerWidth <= 768 ? 'block' : 'none'
          }}
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default AdminLayout;
