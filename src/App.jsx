import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CourseProvider } from './context/CourseContext';
import { LmsProvider } from './context/LmsContext';
import { NotificationProvider } from './context/NotificationContext';
import { FocusProvider } from './context/FocusContext';
import { LanguageProvider } from './context/LanguageContext';
import { PaymentProvider } from './context/PaymentContext';
import { CartProvider } from './context/CartContext';

import MainLayout from './components/layout/MainLayout';
import CinematicIntro from './components/intro/CinematicIntro';
import ProtectedRoute, { getHomeRouteForRole } from './components/auth/ProtectedRoute';

// Entry & Auth Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import NotFoundPage from './pages/NotFoundPage';

// Student Portal Pages
import DashboardPage from './pages/DashboardPage';
import CoursesPage from './pages/CoursesPage';
import CourseDetailPage from './pages/CourseDetailPage';
import ClassroomPage from './pages/ClassroomPage';
import MyLearningPage from './pages/MyLearningPage';
import MyCoursesPage from './pages/MyCoursesPage';
import AssignmentsPage from './pages/AssignmentsPage';
import QuizzesPage from './pages/QuizzesPage';
import NotesPage from './pages/NotesPage';
import AnnouncementsPage from './pages/AnnouncementsPage';
import ProgressPage from './pages/ProgressPage';
import PlannerPage from './pages/PlannerPage';
import AchievementsPage from './pages/AchievementsPage';
import SavedLessonsPage from './pages/SavedLessonsPage';
import ProfilePage from './pages/ProfilePage';
import SmartLearningPage from './pages/SmartLearningPage';
import FocusRoomPage from './pages/FocusRoomPage';
import CheckoutPage from './pages/CheckoutPage';
import StudentAttendancePage from './pages/StudentAttendancePage';
import CertificatesPage from './pages/CertificatesPage';

// Teacher Portal Pages
import TeacherDashboardPage from './pages/teacher/TeacherDashboardPage';
import TeacherCoursesPage from './pages/teacher/TeacherCoursesPage';
import TeacherAssignmentsPage from './pages/teacher/TeacherAssignmentsPage';
import TeacherQuizzesPage from './pages/teacher/TeacherQuizzesPage';
import TeacherStudentsPage from './pages/teacher/TeacherStudentsPage';
import TeacherAttendancePage from './pages/teacher/TeacherAttendancePage';

// Admin Portal Pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminCoursesPage from './pages/admin/AdminCoursesPage';
import AdminEnrollmentsPage from './pages/admin/AdminEnrollmentsPage';
import AdminAttendancePage from './pages/admin/AdminAttendancePage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import AdminQRManagementPage from './pages/admin/AdminQRManagementPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import PortalAnnouncementsPage from './pages/admin/PortalAnnouncementsPage';

function RootEntryRoute({ onReplayIntro }) {
  const { isAuthenticated, user } = useAuth();
  if (isAuthenticated && user) {
    return <Navigate to={getHomeRouteForRole(user.role)} replace />;
  }
  return <LoginPage onReplayIntro={onReplayIntro} />;
}

export default function App() {
  const [showIntro, setShowIntro] = useState(false);

  const handleCompleteIntro = () => {
    sessionStorage.setItem('learnsphere_intro_seen', 'true');
    setShowIntro(false);
  };

  const handleReplayIntro = () => {
    setShowIntro(true);
  };

  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <CourseProvider>
            <LmsProvider>
              <CartProvider>
                <PaymentProvider>
                  <NotificationProvider>
                    <FocusProvider>
                      {showIntro && <CinematicIntro onComplete={handleCompleteIntro} />}

                      <BrowserRouter>
                        <Routes>
                          {/* Entry & Independent Portal Login Routes */}
                          <Route path="/" element={<RootEntryRoute onReplayIntro={handleReplayIntro} />} />
                          <Route path="/login" element={<LoginPage onReplayIntro={handleReplayIntro} />} />
                          <Route path="/login/student" element={<LoginPage lockedRole="student" onReplayIntro={handleReplayIntro} />} />
                          <Route path="/login/teacher" element={<LoginPage lockedRole="teacher" onReplayIntro={handleReplayIntro} />} />
                          <Route path="/login/admin" element={<LoginPage lockedRole="admin" onReplayIntro={handleReplayIntro} />} />
                          <Route path="/signup" element={<SignupPage />} />

                          {/* Main App Shell */}
                          <Route element={<MainLayout onReplayIntro={handleReplayIntro} />}>
                            {/* Public Platform Showcase */}
                            <Route path="/showcase" element={<LandingPage onReplayIntro={handleReplayIntro} />} />
                            <Route path="/courses" element={<CoursesPage />} />
                            <Route path="/courses/:courseId" element={<CourseDetailPage />} />

                            {/* Student Portal (RBAC Protected) */}
                            <Route path="/dashboard" element={<ProtectedRoute allowedRoles={['student']}><DashboardPage /></ProtectedRoute>} />
                            <Route path="/checkout" element={<ProtectedRoute allowedRoles={['student']}><CheckoutPage /></ProtectedRoute>} />
                            <Route path="/checkout/:courseId" element={<ProtectedRoute allowedRoles={['student']}><CheckoutPage /></ProtectedRoute>} />
                            <Route path="/learn/:courseId" element={<ProtectedRoute allowedRoles={['student']}><ClassroomPage /></ProtectedRoute>} />
                            <Route path="/learn/:courseId/lesson/:lessonId" element={<ProtectedRoute allowedRoles={['student']}><ClassroomPage /></ProtectedRoute>} />
                            <Route path="/my-learning" element={<ProtectedRoute allowedRoles={['student']}><MyLearningPage /></ProtectedRoute>} />
                            <Route path="/my-courses" element={<ProtectedRoute allowedRoles={['student']}><MyCoursesPage /></ProtectedRoute>} />
                            <Route path="/attendance" element={<ProtectedRoute allowedRoles={['student']}><StudentAttendancePage /></ProtectedRoute>} />
                            <Route path="/certificates" element={<ProtectedRoute allowedRoles={['student']}><CertificatesPage /></ProtectedRoute>} />
                            <Route path="/assignments" element={<ProtectedRoute allowedRoles={['student']}><AssignmentsPage /></ProtectedRoute>} />
                            <Route path="/quizzes" element={<ProtectedRoute allowedRoles={['student']}><QuizzesPage /></ProtectedRoute>} />
                            <Route path="/notes" element={<ProtectedRoute allowedRoles={['student']}><NotesPage /></ProtectedRoute>} />
                            <Route path="/announcements" element={<ProtectedRoute allowedRoles={['student']}><AnnouncementsPage /></ProtectedRoute>} />
                            <Route path="/progress" element={<ProtectedRoute allowedRoles={['student']}><ProgressPage /></ProtectedRoute>} />
                            <Route path="/smart-learning" element={<ProtectedRoute allowedRoles={['student']}><SmartLearningPage /></ProtectedRoute>} />
                            <Route path="/focus-room" element={<ProtectedRoute allowedRoles={['student']}><FocusRoomPage /></ProtectedRoute>} />
                            <Route path="/planner" element={<ProtectedRoute allowedRoles={['student']}><PlannerPage /></ProtectedRoute>} />
                            <Route path="/achievements" element={<ProtectedRoute allowedRoles={['student']}><AchievementsPage /></ProtectedRoute>} />
                            <Route path="/saved" element={<ProtectedRoute allowedRoles={['student']}><SavedLessonsPage /></ProtectedRoute>} />
                            <Route path="/profile" element={<ProtectedRoute allowedRoles={['student']}><ProfilePage /></ProtectedRoute>} />

                            {/* Teacher Portal (RBAC Protected) */}
                            <Route path="/teacher" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherDashboardPage /></ProtectedRoute>} />
                            <Route path="/teacher/courses" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherCoursesPage /></ProtectedRoute>} />
                            <Route path="/teacher/assignments" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherAssignmentsPage /></ProtectedRoute>} />
                            <Route path="/teacher/quizzes" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherQuizzesPage /></ProtectedRoute>} />
                            <Route path="/teacher/students" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherStudentsPage /></ProtectedRoute>} />
                            <Route path="/teacher/attendance" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherAttendancePage /></ProtectedRoute>} />
                            <Route path="/teacher/announcements" element={<ProtectedRoute allowedRoles={['teacher']}><PortalAnnouncementsPage /></ProtectedRoute>} />
                            <Route path="/teacher/profile" element={<ProtectedRoute allowedRoles={['teacher']}><ProfilePage /></ProtectedRoute>} />

                            {/* Admin Portal (RBAC Protected) */}
                            <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboardPage /></ProtectedRoute>} />
                            <Route path="/admin/students" element={<ProtectedRoute allowedRoles={['admin']}><AdminUsersPage roleFilter="student" /></ProtectedRoute>} />
                            <Route path="/admin/teachers" element={<ProtectedRoute allowedRoles={['admin']}><AdminUsersPage roleFilter="teacher" /></ProtectedRoute>} />
                            <Route path="/admin/courses" element={<ProtectedRoute allowedRoles={['admin']}><AdminCoursesPage /></ProtectedRoute>} />
                            <Route path="/admin/enrollments" element={<ProtectedRoute allowedRoles={['admin']}><AdminEnrollmentsPage /></ProtectedRoute>} />
                            <Route path="/admin/attendance" element={<ProtectedRoute allowedRoles={['admin']}><AdminAttendancePage /></ProtectedRoute>} />
                            <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['admin']}><AdminReportsPage /></ProtectedRoute>} />
                            <Route path="/admin/announcements" element={<ProtectedRoute allowedRoles={['admin']}><PortalAnnouncementsPage /></ProtectedRoute>} />
                            <Route path="/admin/qr-codes" element={<ProtectedRoute allowedRoles={['admin']}><AdminQRManagementPage /></ProtectedRoute>} />
                            <Route path="/admin/settings" element={<ProtectedRoute allowedRoles={['admin']}><AdminSettingsPage /></ProtectedRoute>} />
                            <Route path="/admin/profile" element={<ProtectedRoute allowedRoles={['admin']}><ProfilePage /></ProtectedRoute>} />

                            <Route path="*" element={<NotFoundPage />} />
                          </Route>
                        </Routes>
                      </BrowserRouter>
                    </FocusProvider>
                  </NotificationProvider>
                </PaymentProvider>
              </CartProvider>
            </LmsProvider>
          </CourseProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
