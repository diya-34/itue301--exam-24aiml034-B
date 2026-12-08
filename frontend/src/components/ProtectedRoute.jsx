import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Protects routes against unauthenticated access and optional role restrictions.
 * - Unauthenticated users redirect to '/'
 * - Non-doctors accessing a doctor-only route redirect to '/my-appointments'
 */
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/my-appointments" replace />;
  }

  return children;
};

export default ProtectedRoute;
