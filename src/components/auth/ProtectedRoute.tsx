import { ReactNode, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

interface ProtectedRouteProps {
  children: ReactNode;
  // In teacher dashboard, we only have teacher and admin roles
  allowedRoles?: ('teacher' | 'admin')[];
  // For admin-only routes
  adminOnly?: boolean;
}

const ProtectedRoute = ({ 
  children, 
  allowedRoles = ['teacher', 'admin'],
  adminOnly = false
}: ProtectedRouteProps) => {
  const { isAuthenticated, user, isLoading, checkAuth } = useAuth();
  const location = useLocation();
  useEffect(() => {
    // Verify authentication status
    if (!isLoading && !isAuthenticated) {
      checkAuth();
    }
    // Remove checkAuth from dependencies to prevent infinite loop
  }, [isAuthenticated, isLoading]);

  // Loading state
  if (isLoading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  // Not authenticated - redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  // Enforce student role restriction - students should never access this dashboard
  if (user && user.role === 'student') {
    return <Navigate to="/unauthorized" replace />;
  }
  
  // Check for admin-only routes
  if (adminOnly && user && user.role !== 'admin') {
    return <Navigate to="/unauthorized" replace />;
  }

  // User doesn't have the required role
  if (user && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // User is authenticated and authorized
  return <>{children}</>;
};

export default ProtectedRoute;
