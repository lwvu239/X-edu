// ===== CÁC HẰNG SỐ / NHÃN TRẠNG THÁI DÙNG CHUNG =====

export const ROLES = {
  admin: { label: 'Quản lý đào tạo', home: '/admin' },
  teacher: { label: 'Giảng viên', home: '/teacher' },
  student: { label: 'Học viên', home: '/student' },
  parent: { label: 'Phụ huynh', home: '/parent' },
};

// Trạng thái điểm danh
export const ATTENDANCE_STATUS = {
  present: { label: 'Có mặt', color: 'green' },
  late: { label: 'Đi muộn', color: 'amber' },
  excused: { label: 'Vắng có phép', color: 'blue' },
  absent: { label: 'Vắng không phép', color: 'red' },
};

// Luồng trạng thái đăng ký gói học
export const REG_STATUS = ['Mới đăng ký', 'Đã xác nhận', 'Đã xếp lớp', 'Đã hủy'];

export const STUDENT_STATUS = ['Đang học', 'Chờ xếp lớp', 'Bảo lưu', 'Hoàn thành'];

export const FEEDBACK_STATUS = ['Mới', 'Đang xử lý', 'Đã xử lý'];

// Loại phản hồi theo vai trò người gửi
export const FEEDBACK_TYPES = {
  student: ['Góp ý chất lượng giảng dạy', 'Hỗ trợ học tập', 'Hỗ trợ kỹ thuật', 'Khác'],
  parent: ['Xin nghỉ phép', 'Đề xuất chuyển ca', 'Góp ý chất lượng giảng dạy', 'Khác'],
  teacher: ['Đề xuất đổi lịch / phòng', 'Hỗ trợ kỹ thuật', 'Góp ý', 'Khác'],
};

export const SHIFTS = [
  'Tối 2-4-6 (18:00 - 19:30)',
  'Tối 3-5-7 (18:00 - 20:00)',
  'Tối 3-5 (19:30 - 21:00, Online)',
  'Sáng T7-CN (08:00 - 09:30)',
];

export const ROOMS = ['P201', 'P202', 'P301', 'P302', 'Online'];

// Màu nhận diện lớp (viết đủ tên class để Tailwind không bị lọc mất)
export const CLASS_COLORS = {
  blue: 'bg-blue-50 border-blue-200 text-blue-900',
  violet: 'bg-violet-50 border-violet-200 text-violet-900',
  emerald: 'bg-emerald-50 border-emerald-200 text-emerald-900',
  amber: 'bg-amber-50 border-amber-200 text-amber-900',
  rose: 'bg-rose-50 border-rose-200 text-rose-900',
  cyan: 'bg-cyan-50 border-cyan-200 text-cyan-900',
};
export const CLASS_COLOR_KEYS = Object.keys(CLASS_COLORS);
