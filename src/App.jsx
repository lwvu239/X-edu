// ===== ĐỊNH TUYẾN (ROUTES) CỦA ỨNG DỤNG =====
// Mỗi vai trò có 1 nhánh route riêng, được bảo vệ bởi <RequireRole>.
import { Routes, Route, Navigate } from 'react-router-dom';
import RequireRole from './components/RequireRole';
import AppLayout from './components/layout/AppLayout';

// Trang công khai
import HomePage from './pages/public/HomePage';
import LoginPage from './pages/public/LoginPage';
import NotFoundPage from './pages/public/NotFoundPage';
// Dùng chung
import AccountPage from './pages/shared/AccountPage';
import SendFeedbackPage from './pages/shared/SendFeedbackPage';
import ClassDetailPage from './pages/shared/ClassDetailPage';
// Quản lý đào tạo
import AdminDashboard from './pages/admin/AdminDashboard';
import PackagesPage from './pages/admin/PackagesPage';
import ClassesPage from './pages/admin/ClassesPage';
import SchedulePage from './pages/admin/SchedulePage';
import FeedbackAdminPage from './pages/admin/FeedbackAdminPage';
// Giảng viên
import TeacherSchedulePage from './pages/teacher/TeacherSchedulePage';
import TeacherClassesPage from './pages/teacher/TeacherClassesPage';
import TeacherStatsPage from './pages/teacher/TeacherStatsPage';
// Học viên
import StudentSchedulePage from './pages/student/StudentSchedulePage';
import StudentAssignmentsPage from './pages/student/StudentAssignmentsPage';
import TakeTestPage from './pages/student/TakeTestPage';
import StudentResultsPage from './pages/student/StudentResultsPage';
import CoursesPage from './pages/student/CoursesPage';
// Phụ huynh
import ParentSchedulePage from './pages/parent/ParentSchedulePage';
import ParentProgressPage from './pages/parent/ParentProgressPage';
import ParentRegisterPage from './pages/parent/ParentRegisterPage';

// Bọc layout + kiểm tra vai trò
const guard = (role) => (
  <RequireRole role={role}>
    <AppLayout />
  </RequireRole>
);

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />

      <Route path="/admin" element={guard('admin')}>
        <Route index element={<AdminDashboard />} />
        <Route path="packages" element={<PackagesPage />} />
        <Route path="classes" element={<ClassesPage />} />
        <Route path="classes/:classId" element={<ClassDetailPage readOnly />} />
        <Route path="schedule" element={<SchedulePage />} />
        <Route path="feedback" element={<FeedbackAdminPage />} />
        <Route path="account" element={<AccountPage />} />
      </Route>

      <Route path="/teacher" element={guard('teacher')}>
        <Route index element={<TeacherSchedulePage />} />
        <Route path="classes" element={<TeacherClassesPage />} />
        <Route path="classes/:classId" element={<ClassDetailPage />} />
        <Route path="stats" element={<TeacherStatsPage />} />
        <Route path="feedback" element={<SendFeedbackPage />} />
        <Route path="account" element={<AccountPage />} />
      </Route>

      <Route path="/student" element={guard('student')}>
        <Route index element={<StudentSchedulePage />} />
        <Route path="assignments" element={<StudentAssignmentsPage />} />
        <Route path="tests/:assignmentId" element={<TakeTestPage />} />
        <Route path="results" element={<StudentResultsPage />} />
        <Route path="courses" element={<CoursesPage />} />
        <Route path="feedback" element={<SendFeedbackPage />} />
        <Route path="account" element={<AccountPage />} />
      </Route>

      <Route path="/parent" element={guard('parent')}>
        <Route index element={<ParentSchedulePage />} />
        <Route path="progress" element={<ParentProgressPage />} />
        <Route path="feedback" element={<SendFeedbackPage />} />
        <Route path="register" element={<ParentRegisterPage />} />
        <Route path="account" element={<AccountPage />} />
      </Route>

      <Route path="/home" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
