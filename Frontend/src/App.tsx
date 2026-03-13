import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import UserDashboard from './pages/UserDashboard';
import BookingPage from './pages/BookingPage';
import HistoryPage from './pages/HistoryPage';
import MyBookingsPage from './pages/MyBookingsPage';
import BookNowPage from './pages/BookNowPage';
import ProfilePage from './pages/ProfilePage';
import BrowseGroundsPage from './pages/BrowseGroundsPage';
import GroundsPage from './pages/GroundsPage';
import PaymentPage from './pages/PaymentPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminFacilitiesPage from './pages/admin/AdminFacilitiesPage';
import AdminBookingsPage from './pages/admin/AdminBookingsPage';
import AdminMaintenancePage from './pages/admin/AdminMaintenancePage';
import ProtectedRoute from './components/common/ProtectedRoute';
import { ToastProvider } from './components/admin/ToastContainer';

// Import AOS (You must install 'aos' for this to work: npm install aos)
// @ts-ignore
import AOS from 'aos';
import 'aos/dist/aos.css';
import './styles/admin.css';

// Component to handle dynamic body className based on route
const AppContent: React.FC = () => {
  const location = useLocation();

  // Initialize AOS on component mount
  useEffect(() => {
    AOS.init({
      duration: 800,
      easing: 'ease-in-out',
      once: true
    });
    AOS.refresh();
  }, []);

  // Dynamic body class based on the current route
  const bodyClassName = (location.pathname === '/login' || location.pathname === '/register') 
    ? 'auth-background' 
    : 'bg-gray-50';

  return (
    <div className={bodyClassName}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/grounds" element={<GroundsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        
        {/* User Routes - Protected for 'user' role only */}
        <Route 
          path="/user-dashboard" 
          element={
            <ProtectedRoute requiredRole="user">
              <UserDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute requiredRole="user">
              <UserDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/booking" 
          element={
            <ProtectedRoute requiredRole="user">
              <BookingPage />
            </ProtectedRoute>
          } 
        />
        <Route path="/browse-grounds" element={<BrowseGroundsPage />} />
        <Route 
          path="/book-now" 
          element={
            <ProtectedRoute requiredRole="user">
              <BookNowPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/my-bookings" 
          element={
            <ProtectedRoute requiredRole="user">
              <MyBookingsPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/history" 
          element={
            <ProtectedRoute requiredRole="user">
              <HistoryPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute requiredRole="user">
              <ProfilePage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/payment" 
          element={
            <ProtectedRoute requiredRole="user">
              <PaymentPage />
            </ProtectedRoute>
          } 
        />
        
        {/* Admin Routes - Protected for 'admin' role only */}
        <Route 
          path="/admin" 
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/users" 
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminUsersPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/facilities" 
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminFacilitiesPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/bookings" 
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminBookingsPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/maintenance" 
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminMaintenancePage />
            </ProtectedRoute>
          } 
        />
      </Routes>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </Router>
  );
};

export default App;