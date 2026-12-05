// ===== MENU SIDEBAR THEO TỪNG VAI TRÒ =====
import {
  LayoutDashboard, Package, Users, CalendarDays, MessageSquare, BookOpen, BarChart3,
  ClipboardList, GraduationCap, LineChart, UserPlus, KeyRound,
} from 'lucide-react';

export const NAVIGATION = {
  admin: [
    { to: '/admin', label: 'Tổng quan', icon: LayoutDashboard, end: true },
    { to: '/admin/packages', label: 'Gói học & Tuyển sinh', icon: Package },
    { to: '/admin/classes', label: 'Học viên & Lớp học', icon: Users },
    { to: '/admin/schedule', label: 'Thời khóa biểu', icon: CalendarDays },
    { to: '/admin/feedback', label: 'Hỗ trợ & Phản hồi', icon: MessageSquare },
  ],
  teacher: [
    { to: '/teacher', label: 'Lịch giảng dạy', icon: CalendarDays, end: true },
    { to: '/teacher/classes', label: 'Lớp học của tôi', icon: BookOpen },
    { to: '/teacher/stats', label: 'Thống kê lớp dạy', icon: BarChart3 },
    { to: '/teacher/feedback', label: 'Gửi phản hồi', icon: MessageSquare },
  ],
  student: [
    { to: '/student', label: 'Lịch học của tôi', icon: CalendarDays, end: true },
    { to: '/student/assignments', label: 'Bài tập & Kiểm tra', icon: ClipboardList },
    { to: '/student/results', label: 'Kết quả học tập', icon: LineChart },
    { to: '/student/courses', label: 'Khóa học & Đăng ký', icon: GraduationCap },
    { to: '/student/feedback', label: 'Góp ý & Hỗ trợ', icon: MessageSquare },
  ],
  parent: [
    { to: '/parent', label: 'Lịch học & Điểm danh', icon: CalendarDays, end: true },
    { to: '/parent/progress', label: 'Tiến độ học tập', icon: LineChart },
    { to: '/parent/feedback', label: 'Phản hồi phụ huynh', icon: MessageSquare },
    { to: '/parent/register', label: 'Đăng ký gói học cho con', icon: UserPlus },
  ],
};

export const ACCOUNT_ITEM = { label: 'Đổi mật khẩu', icon: KeyRound, path: 'account' };
