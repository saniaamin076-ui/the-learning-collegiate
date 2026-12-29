import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import PublicLayout from './layouts/PublicLayout';
import StudentLayout from './layouts/StudentLayout';
import AdminLayout from './layouts/AdminLayout';

import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import AcademicsPage from './pages/public/AcademicsPage';
import ProfessionalCoursesPage from './pages/public/ProfessionalCoursesPage';
import CourseDetailPage from './pages/public/CourseDetailPage';
import AdmissionsPage from './pages/public/AdmissionsPage';
import AnnouncementsPage from './pages/public/AnnouncementsPage';
import ContactPage from './pages/public/ContactPage';
import LegalPage from './pages/public/LegalPage';
import {
    LoginPage,
    ActivateAccountPage,
    ForgotPasswordPage,
    ResetPasswordPage,
} from './pages/public/AuthPages';

import StudentDashboard from './pages/student/StudentDashboard';
import StudentCourses from './pages/student/StudentCourses';
import StudentClasses from './pages/student/StudentClasses';
import StudentResources from './pages/student/StudentResources';
import StudentAnnouncements from './pages/student/StudentAnnouncements';
import StudentProfile from './pages/student/StudentProfile';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminAdmissions from './pages/admin/AdminAdmissions';
import AdminStudents from './pages/admin/AdminStudents';
import AdminCourses from './pages/admin/AdminCourses';
import AdminClasses from './pages/admin/AdminClasses';
import AdminResources from './pages/admin/AdminResources';
import AdminAnnouncements from './pages/admin/AdminAnnouncements';
import AdminContent from './pages/admin/AdminContent';
import AdminSettings from './pages/admin/AdminSettings';
import AdminAuditLogs from './pages/admin/AdminAuditLogs';

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route element={<PublicLayout />}>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/about" element={<AboutPage />} />
                        <Route path="/academics" element={<AcademicsPage />} />
                        <Route path="/professional-courses" element={<ProfessionalCoursesPage />} />
                        <Route path="/courses/:slug" element={<CourseDetailPage />} />
                        <Route path="/admissions" element={<AdmissionsPage />} />
                        <Route path="/announcements" element={<AnnouncementsPage />} />
                        <Route path="/contact" element={<ContactPage />} />
                        <Route path="/privacy-policy" element={<LegalPage type="privacy" />} />
                        <Route path="/terms" element={<LegalPage type="terms" />} />
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/activate" element={<ActivateAccountPage />} />
                        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                        <Route path="/reset-password" element={<ResetPasswordPage />} />
                    </Route>

                    <Route
                        path="/student"
                        element={
                            <ProtectedRoute allowedRoles={['student']}>
                                <StudentLayout />
                            </ProtectedRoute>
                        }
                    >
                        <Route index element={<StudentDashboard />} />
                        <Route path="courses" element={<StudentCourses />} />
                        <Route path="classes" element={<StudentClasses />} />
                        <Route path="resources" element={<StudentResources />} />
                        <Route path="schedule" element={<StudentClasses />} />
                        <Route path="announcements" element={<StudentAnnouncements />} />
                        <Route path="profile" element={<StudentProfile />} />
                    </Route>

                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
                                <AdminLayout />
                            </ProtectedRoute>
                        }
                    >
                        <Route index element={<AdminDashboard />} />
                        <Route path="admissions" element={<AdminAdmissions />} />
                        <Route path="students" element={<AdminStudents />} />
                        <Route path="courses" element={<AdminCourses />} />
                        <Route path="classes" element={<AdminClasses />} />
                        <Route path="resources" element={<AdminResources />} />
                        <Route path="announcements" element={<AdminAnnouncements />} />
                        <Route path="content" element={<AdminContent />} />
                        <Route path="settings" element={<AdminSettings />} />
                        <Route path="audit-logs" element={<AdminAuditLogs />} />
                    </Route>

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

