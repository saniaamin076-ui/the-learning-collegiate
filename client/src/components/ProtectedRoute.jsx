import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F9FC]">
        <div className="rounded-xl border border-[#E4EAF1] bg-white px-6 py-4 text-sm font-medium text-[#667085] shadow-sm">
          Verifying session...
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const redirectTarget =
      user.role === 'student'
        ? '/student'
        : user.role === 'admin' || user.role === 'super_admin'
        ? '/admin'
        : '/';
    return <Navigate to={redirectTarget} replace />;
  }

  return children;
}
