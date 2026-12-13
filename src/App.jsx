import React, { useState, lazy, Suspense } from 'react';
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
import { ToastProvider } from './context/ToastContext';

import MainLayout from './components/layout/MainLayout';
import CinematicIntro from './components/intro/CinematicIntro';
import ProtectedRoute, { getHomeRouteForRole } from './components/auth/ProtectedRoute';
import Loader from './components/common/Loader';
import ErrorBoundary from './components/common/ErrorBoundary';

// Entry & Auth Pages (Lazy-loaded for Code Splitting)
const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const SignupPage = lazy(() => import('./pages/SignupPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const DeveloperHubPage = lazy(() => import('./pages/DeveloperHubPage'));

// Student Portal Pages
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const CoursesPage = lazy(() => import('./pages/CoursesPage'));
const CourseDetailPage = lazy(() => import('./pages/CourseDetailPage'));
const ClassroomPage = lazy(() => import('./pages/ClassroomPage'));
const MyLearningPage = lazy(() => import('./pages/MyLearningPage'));
const MyCoursesPage = lazy(() => import('./pages/MyCoursesPage'));
const AssignmentsPage = lazy(() => import('./pages/AssignmentsPage'));
const QuizzesPage = lazy(() => import('./pages/QuizzesPage'));
const NotesPage = lazy(() => import('./pages/NotesPage'));
const AnnouncementsPage = lazy(() => import('./pages/AnnouncementsPage'));
const ProgressPage = lazy(() => import('./pages/ProgressPage'));
const PlannerPage = lazy(() => import('./pages/PlannerPage'));
const AchievementsPage = lazy(() => import('./pages/AchievementsPage'));
const SavedLessonsPage = lazy(() => import('./pages/SavedLessonsPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const SmartLearningPage = lazy(() => import('./pages/SmartLearningPage'));
const FocusRoomPage = lazy(() => import('./pages/FocusRoomPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const StudentAttendancePage = lazy(() => import('./pages/StudentAttendancePage'));
const CertificatesPage = lazy(() => import('./pages/CertificatesPage'));

// Teacher Portal Pages
const TeacherDashboardPage = lazy(() => import('./pages/teacher/TeacherDashboardPage'));
const TeacherCoursesPage = lazy(() => import('./pages/teacher/TeacherCoursesPage'));
const TeacherAssignmentsPage = lazy(() => import('./pages/teacher/TeacherAssignmentsPage'));
const TeacherQuizzesPage = lazy(() => import('./pages/teacher/TeacherQuizzesPage'));
const TeacherStudentsPage = lazy(() => import('./pages/teacher/TeacherStudentsPage'));
const TeacherAttendancePage = lazy(() => import('./pages/teacher/TeacherAttendancePage'));

// Admin Portal Pages
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'));
const AdminCoursesPage = lazy(() => import('./pages/admin/AdminCoursesPage'));
const AdminEnrollmentsPage = lazy(() => import('./pages/admin/AdminEnrollmentsPage'));
const AdminAttendancePage = lazy(() => import('./pages/admin/AdminAttendancePage'));
const AdminReportsPage = lazy(() => import('./pages/admin/AdminReportsPage'));
const AdminQRManagementPage = lazy(() => import('./pages/admin/AdminQRManagementPage'));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage'));
const PortalAnnouncementsPage = lazy(() => import('./pages/admin/PortalAnnouncementsPage'));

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
        <ToastProvider>
          <AuthProvider>
            <CourseProvider>
              <LmsProvider>
                <CartProvider>
                  <PaymentProvider>
                    <NotificationProvider>
                      <FocusProvider>
                        {showIntro && <CinematicIntro onComplete={handleCompleteIntro} />}

                        <BrowserRouter>
                          <ErrorBoundary>
                            <Suspense fallback={<Loader text="Loading LearnSphere module..." />}>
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
                                  {/* Public Platform Showcase & API Hub */}
                                  <Route path="/showcase" element={<LandingPage onReplayIntro={handleReplayIntro} />} />
                                  <Route path="/courses" element={<CoursesPage />} />
                                  <Route path="/courses/:courseId" element={<CourseDetailPage />} />
                                  <Route
                                    path="/developer-hub"
                                    element={
                                      <ProtectedRoute allowedRoles={['student', 'teacher', 'admin']}>
                                        <DeveloperHubPage />
                                      </ProtectedRoute>
                                    }
                                  />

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
                            </Suspense>
                          </ErrorBoundary>
                        </BrowserRouter>
                      </FocusProvider>
                    </NotificationProvider>
                  </PaymentProvider>
                </CartProvider>
              </LmsProvider>
            </CourseProvider>
          </AuthProvider>
        </ToastProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
