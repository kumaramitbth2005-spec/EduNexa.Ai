import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingScreen from '../components/common/LoadingScreen';
import DashboardLayout from '../components/layout/DashboardLayout';

// Eagerly imported core navigation pages for instant 0ms switching
import Landing from '../pages/Landing';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import GuestExplore from '../pages/guest/GuestExplore';
import StudentDashboard from '../pages/student/Dashboard';
import CoursesPage from '../pages/student/Courses';
import CourseDetail from '../pages/student/CourseDetail';
import MyLearning from '../pages/student/MyLearning';
import MaterialsPage from '../pages/student/Materials';
import ProfilePage from '../pages/student/Profile';
import SubjectNotes from '../pages/student/SubjectNotes';
import DsaLearning from '../pages/student/DsaLearning';
import PracticeDashboard from '../pages/practice/PracticeDashboard';
import AITutor from '../pages/ai/AITutor';
import DocumentUpload from '../pages/ai/DocumentUpload';
import SavedNotes from '../pages/ai/SavedNotes';
import StudyPlannerDB from '../pages/ai/StudyPlannerDB';
import QuestionGenerator from '../pages/ai/QuestionGenerator';
import ExamsPage from '../pages/exam/ExamsPage';
import CommunityPage from '../pages/community/CommunityPage';
import CareerPage from '../pages/career/CareerPage';

// Lazy-loaded secondary / specialized pages
const ForgotPassword = lazy(() => import('../pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('../pages/auth/ResetPassword'));
const CourseEnrollmentForm = lazy(() => import('../pages/student/CourseEnrollmentForm'));
const CourseLearning = lazy(() => import('../pages/student/CourseLearning'));
const CourseAssignments = lazy(() => import('../pages/student/CourseAssignments'));
const CourseAssessment = lazy(() => import('../pages/student/CourseAssessment'));
const CertificatePage = lazy(() => import('../pages/student/CertificatePage'));
const VerifyCertificate = lazy(() => import('../pages/student/VerifyCertificate'));
const PracticeSession = lazy(() => import('../pages/practice/PracticeSession'));
const PracticeReport = lazy(() => import('../pages/practice/PracticeReport'));
const PDFSummarizer = lazy(() => import('../pages/ai/PDFSummarizer'));
const StudyPlanner = lazy(() => import('../pages/ai/StudyPlanner'));
const TakeExam = lazy(() => import('../pages/exam/TakeExam'));
const ExamResult = lazy(() => import('../pages/exam/ExamResult'));
const ExamHistory = lazy(() => import('../pages/exam/ExamHistory'));
const PostDetail = lazy(() => import('../pages/community/PostDetail'));
const CreatePost = lazy(() => import('../pages/community/CreatePost'));
const TeacherDashboard = lazy(() => import('../pages/teacher/TeacherDashboard'));
const ManageCourses = lazy(() => import('../pages/teacher/ManageCourses'));
const CourseEditor = lazy(() => import('../pages/teacher/CourseEditor'));
const ManageExams = lazy(() => import('../pages/teacher/ManageExams'));
const ExamEditor = lazy(() => import('../pages/teacher/ExamEditor'));
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'));
const UserManagement = lazy(() => import('../pages/admin/UserManagement'));

// Guard components
const GuestBlockedRedirect = () => {
  const { openGuestUpgradeModal } = useAuth();
  React.useEffect(() => {
    openGuestUpgradeModal();
  }, [openGuestUpgradeModal]);
  return <Navigate to="/explore" replace />;
};

const ProtectedRoute = ({ children, roles }) => {
  const { isAuthenticated, isGuest, user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingScreen />;
  if (isGuest) {
    return <GuestBlockedRedirect />;
  }
  if (!isAuthenticated) {
    // Preserve requested path and query string so user returns here after login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
};

const GuestOrAuthRoute = ({ children }) => {
  const { isAuthenticated, isGuest, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingScreen />;
  if (!isAuthenticated && !isGuest) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingScreen />;
  if (isAuthenticated) {
    const fromPath = location.state?.from?.pathname;
    if (fromPath && fromPath !== '/login') {
      return <Navigate to={fromPath} replace />;
    }
    const redirectMap = { admin: '/admin', teacher: '/teacher', student: '/dashboard' };
    return <Navigate to={redirectMap[user?.role] || '/dashboard'} replace />;
  }
  return children;
};

export default function AppRoutes() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/verify-certificate/:certificateId?" element={<VerifyCertificate />} />

        {/* Guest & Public Learning Routes */}
        <Route path="/explore" element={<GuestOrAuthRoute><DashboardLayout /></GuestOrAuthRoute>}>
          <Route index element={<GuestExplore />} />
        </Route>

        {/* Student Routes */}
        <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<StudentDashboard />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        <Route path="/my-learning" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<MyLearning />} />
        </Route>

        <Route path="/courses" element={<GuestOrAuthRoute><DashboardLayout /></GuestOrAuthRoute>}>
          <Route index element={<CoursesPage />} />
          <Route path=":id" element={<CourseDetail />} />
          <Route path=":id/enroll" element={<ProtectedRoute><CourseEnrollmentForm /></ProtectedRoute>} />
          <Route path=":id/assignments" element={<ProtectedRoute><CourseAssignments /></ProtectedRoute>} />
          <Route path=":id/assessment" element={<ProtectedRoute><CourseAssessment /></ProtectedRoute>} />
          <Route path=":id/certificate" element={<ProtectedRoute><CertificatePage /></ProtectedRoute>} />
        </Route>

        {/* Dedicated Fullscreen Learning Experience */}
        <Route path="/courses/:id/learn" element={<ProtectedRoute><CourseLearning /></ProtectedRoute>} />

        <Route path="/materials" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<MaterialsPage />} />
        </Route>

        <Route path="/subject-notes" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<SubjectNotes />} />
        </Route>

        <Route path="/dsa" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<DsaLearning />} />
        </Route>

        <Route path="/practice" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<PracticeDashboard />} />
          <Route path="session/:id" element={<PracticeSession />} />
          <Route path="report/:id" element={<PracticeReport />} />
        </Route>

        <Route path="/ai" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/ai/tutor" />} />
          <Route path="tutor" element={<AITutor />} />
          <Route path="summarizer" element={<PDFSummarizer />} />
          <Route path="questions" element={<QuestionGenerator />} />
          <Route path="planner" element={<StudyPlanner />} />
          <Route path="planner-db" element={<StudyPlannerDB />} />
          <Route path="documents" element={<DocumentUpload />} />
          <Route path="notes" element={<SavedNotes />} />
        </Route>

        <Route path="/exams" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<ExamsPage />} />
          <Route path="history" element={<ExamHistory />} />
        </Route>
        <Route path="/exams/:id/take" element={<ProtectedRoute><TakeExam /></ProtectedRoute>} />
        <Route path="/exams/:id/result" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<ExamResult />} />
        </Route>

        <Route path="/community" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<CommunityPage />} />
          <Route path="posts/:id" element={<PostDetail />} />
          <Route path="posts/:id/edit" element={<CreatePost />} />
          <Route path="new" element={<CreatePost />} />
        </Route>

        <Route path="/career" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<CareerPage />} />
        </Route>

        {/* Teacher Routes */}
        <Route path="/teacher" element={<ProtectedRoute roles={['teacher', 'admin']}><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<TeacherDashboard />} />
          <Route path="courses" element={<ManageCourses />} />
          <Route path="courses/new" element={<CourseEditor />} />
          <Route path="courses/:id/edit" element={<CourseEditor />} />
          <Route path="exams" element={<ManageExams />} />
          <Route path="exams/new" element={<ExamEditor />} />
          <Route path="exams/:id/edit" element={<ExamEditor />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute roles={['admin']}><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<UserManagement />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

