import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { getAuthToken } from '../../config/api';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'user';
}

/**
 * ProtectedRoute Component
 * 
 * This component ensures role-based access control:
 * - Checks if user is authenticated (has valid token)
 * - Validates user role matches required role
 * - Redirects unauthorized users to appropriate pages
 * 
 * Role Rules:
 * - Admin can ONLY access admin pages
 * - Users can ONLY access user pages
 * - No role mixing or cross-access allowed
 */
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requiredRole }) => {
  const [isValidating, setIsValidating] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [redirectPath, setRedirectPath] = useState<string>('/login');

  useEffect(() => {
    const validateAccess = () => {
      // Check if user has authentication token
      const token = getAuthToken();
      if (!token) {
        setRedirectPath('/login');
        setIsAuthorized(false);
        setIsValidating(false);
        return;
      }

      // Get user role from localStorage
      const userRole = localStorage.getItem('role');
      
      if (!userRole) {
        // No role found - clear auth and redirect to login
        localStorage.clear();
        setRedirectPath('/login');
        setIsAuthorized(false);
        setIsValidating(false);
        return;
      }

      // If no specific role required, just check authentication
      if (!requiredRole) {
        setIsAuthorized(true);
        setIsValidating(false);
        return;
      }

      // Validate role matches required role
      if (userRole === requiredRole) {
        setIsAuthorized(true);
      } else {
        // Role mismatch - redirect to appropriate dashboard
        if (userRole === 'admin') {
          setRedirectPath('/admin');
        } else {
          setRedirectPath('/booking');
        }
        setIsAuthorized(false);
      }

      setIsValidating(false);
    };

    validateAccess();
  }, [requiredRole]);

  // Show loading state while validating
  if (isValidating) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <p className="mt-4 text-gray-600">Verifying access...</p>
        </div>
      </div>
    );
  }

  // Redirect if not authorized
  if (!isAuthorized) {
    return <Navigate to={redirectPath} replace />;
  }

  // Render protected content
  return <>{children}</>;
};

export default ProtectedRoute;
