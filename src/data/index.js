// ===== TỔNG HỢP DỮ LIỆU MẪU (SEED) =====
// Hàm buildSeedData() trả về toàn bộ "cơ sở dữ liệu" ban đầu của ứng dụng.
// Khi chuyển sang Supabase/Firebase, mỗi mảng dưới đây tương ứng với 1 bảng/collection.
import { DEFAULT_PASSWORD, DEMO_TODAY } from './config';
import { packages } from './packages';
import { teachers } from './teachers';
import { students } from './students';
import { parents } from './parents';
import { classes } from './classes';
import { materials, assignments, submissions } from './learning';
import { registrations, feedbacks } from './requests';
import { addDays, weekdayOf } from '../utils/date';

// Bộ sinh số ngẫu nhiên có "hạt giống" => dữ liệu mẫu giống nhau mỗi lần khởi tạo
function seededRandom(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Sinh các ca học từ 16/11/2026 đến 31/12/2026 dựa trên pattern của từng lớp
function generateSessions() {
  const list = [];
  for (let date = '2026-11-16'; date <= '2026-12-31'; date = addDays(date, 1)) {
    classes.forEach((c) => {
      c.pattern.forEach((p) => {
        if (p.weekday === weekdayOf(date) && date >= c.startDate) {
          list.push({
            id: `SS-${c.id}-${date}`, classId: c.id, date, start: p.start, end: p.end,
            room: c.room, onlineLink: c.onlineLink, type: 'Thường', note: '',
          });
        }
      });
    });
  }
  // Một buổi học bù cố tình xếp TRÙNG phòng P201 và trùng giảng viên với lớp IF-01
  // để minh họa cảnh báo xung đột (màu đỏ) trên thời khóa biểu.
  list.push({
    id: 'SS-MK-01', classId: 'C4', date: '2026-12-02', start: '18:30', end: '20:00',
    room: 'P201', onlineLink: '', type: 'Học bù', note: 'Bù buổi nghỉ ngày 29/11',
  });
  return list;
}

// Sinh dữ liệu điểm danh cho các buổi đã diễn ra (trước ngày demo)
function generateAttendance(sessions) {
  const rand = seededRandom(2026);
  return sessions
    .filter((s) => s.date < DEMO_TODAY && s.type === 'Thường')
    .map((s) => {
      const cls = classes.find((c) => c.id === s.classId);
      return {
        id: `AT-${s.id}`, sessionId: s.id, classId: s.classId, date: s.date,
        savedAt: `${s.date}T${s.end}`,
        records: cls.studentIds.map((sid) => {
          const r = rand();
          const status = r < 0.8 ? 'present' : r < 0.89 ? 'late' : r < 0.95 ? 'excused' : 'absent';
          return { studentId: sid, status, note: status === 'excused' ? 'Phụ huynh xin phép' : '' };
        }),
      };
    });
}

// Tạo tài khoản đăng nhập cho tất cả người dùng (mật khẩu mặc định 123456)
function generateUsers() {
  const users = [
    { id: 'U-ADMIN', email: 'admin@xedu.vn', password: DEFAULT_PASSWORD, role: 'admin', name: 'Đoàn Thanh Mai', refId: null },
  ];
  teachers.forEach((t) => users.push({ id: `U-${t.id}`, email: t.email, password: DEFAULT_PASSWORD, role: 'teacher', name: t.name, refId: t.id }));
  students.forEach((s) => users.push({ id: `U-${s.id}`, email: s.email, password: DEFAULT_PASSWORD, role: 'student', name: s.name, refId: s.id }));
  parents.forEach((p) => users.push({ id: `U-${p.id}`, email: p.email, password: DEFAULT_PASSWORD, role: 'parent', name: p.name, refId: p.id }));
  return users;
}

export function buildSeedData() {
  const sessions = generateSessions();
  // structuredClone: tạo bản sao độc lập để không sửa trực tiếp dữ liệu gốc
  return structuredClone({
    users: generateUsers(),
    packages,
    teachers,
    students,
    parents,
    classes,
    sessions,
    attendance: generateAttendance(sessions),
    materials,
    assignments,
    submissions,
    registrations,
    feedbacks,
  });
}
