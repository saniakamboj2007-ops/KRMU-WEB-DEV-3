import React from 'react';
import { Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import {
  CoursesPage, CourseDetailsPage, StudentDashboard, LearningPage, QuizPage,
  InstructorDashboard, AdminDashboard, ProfilePage, CertificatesPage, NotFoundPage
} from './pages/PlatformPages';

function RequireAuth({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="min-h-screen grid place-items-center text-slate-500">Loading your workspace…</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to={user.role === 'instructor' ? '/instructor' : user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  return <Outlet />;
}

export default function App() {
  return <Routes>
    <Route element={<MainLayout />}>
      <Route path="/" element={<LandingPage />} />
      <Route path="/courses" element={<CoursesPage />} />
      <Route path="/courses/:courseId" element={<CourseDetailsPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
    </Route>
    <Route element={<RequireAuth />}>
      <Route element={<DashboardLayout />}>
        <Route path="/profile" element={<ProfilePage />} />
        <Route element={<RequireAuth roles={['student']} />}>
          <Route path="/dashboard" element={<StudentDashboard />} />
          <Route path="/learn/:courseId" element={<LearningPage />} />
          <Route path="/quiz/:courseId" element={<QuizPage />} />
          <Route path="/certificates" element={<CertificatesPage />} />
        </Route>
        <Route element={<RequireAuth roles={['instructor','admin']} />}>
          <Route path="/instructor" element={<InstructorDashboard />} />
        </Route>
        <Route element={<RequireAuth roles={['admin']} />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>
      </Route>
    </Route>
    <Route path="*" element={<NotFoundPage />} />
  </Routes>;
}
