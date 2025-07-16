import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import AuthPage from '../pages/AuthPage';
import TestAuth from '../pages/TestAuth';
import Dashboard from '../pages/Dashboard';
import SkillsManagement from '../pages/SkillsManagement';
import JobsManagement from '../pages/JobsManagement';
import TeamsManagement from '../pages/TeamsManagement';
import UserProfile from '../pages/UserProfile';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: string[];
}

const ProtectedRoute = ({ children, requiredRoles }: ProtectedRouteProps) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (requiredRoles && !requiredRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/test-auth" element={<TestAuth />} />
      
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/skills"
        element={
          <ProtectedRoute requiredRoles={['ADMIN', 'SKILL_MANAGER']}>
            <SkillsManagement />
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/jobs"
        element={
          <ProtectedRoute requiredRoles={['ADMIN', 'SKILL_MANAGER']}>
            <JobsManagement />
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/teams"
        element={
          <ProtectedRoute requiredRoles={['ADMIN', 'TEAM_MANAGER']}>
            <TeamsManagement />
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <UserProfile />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
