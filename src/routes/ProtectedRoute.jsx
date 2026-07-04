import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const token = sessionStorage.getItem('token');
  const userString = sessionStorage.getItem('user');
  
  if (!token || !userString) {
    return <Navigate to="/login" replace />;
  }

  try {
    const user = JSON.parse(userString);
    const userRole = user.role?.toLowerCase();
    
    if (requireAdmin && userRole !== 'admin') {
      // If user is not an admin but route requires it, redirect to dashboard
      return <Navigate to="/dashboard" replace />;
    }
  } catch (error) {
    // Malformed user data, reset auth state
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
