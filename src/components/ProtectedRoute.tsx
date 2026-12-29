import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { FullScreenLoader } from './UI';

export const ProtectedRoute: React.FC<{
  children: React.ReactNode;
  requireOnboarding?: boolean;
}> = ({ children, requireOnboarding = true }) => {
  const { user, loading: authLoading } = useAuth();
  const { preferences, loading: prefsLoading } = usePreferences();
  const location = useLocation();

  if (authLoading || prefsLoading) {
    return <FullScreenLoader />;
  }

  if (!user) {
    return <Navigate to="/auth" state={{ from: location.pathname }} replace />;
  }

  if (requireOnboarding && !preferences.onboardingCompleted) {
    return <Navigate to="/setup" replace />;
  }

  return <>{children}</>;
};
