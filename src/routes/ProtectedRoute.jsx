import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const token = localStorage.getItem('token');
  const userString = localStorage.getItem('user');
  
  if (!token || !userString) {
    return <Navigate to="/login" replace />;
  }

  try {
    const user = JSON.parse(userString);
    
    if (requireAdmin && user.role !== 'ADMIN') {
      // If user is not an admin but route requires it, redirect to dashboard
      return <Navigate to="/dashboard" replace />;
    }
  } catch (error) {
    // Malformed user data, reset auth state
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
