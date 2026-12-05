// ===== DỊCH VỤ ĐÀO TẠO: GÓI HỌC, ĐĂNG KÝ, LỚP HỌC, HỌC VIÊN =====
import { DEFAULT_PASSWORD } from '../data/config';
import { genId } from '../utils/helpers';
import { nowISO } from '../utils/date';

/* ---------- Gói học ---------- */
export const addPackage = (db, data) => ({ ...db, packages: [...db.packages, { ...data, id: genId('P') }] });
export const updatePackage = (db, id, data) => ({ ...db, packages: db.packages.map((p) => (p.id === id ? { ...p, ...data } : p)) });
export const deletePackage = (db, id) => ({ ...db, packages: db.packages.filter((p) => p.id !== id) });

/* ---------- Đăng ký gói học ---------- */
export const createRegistration = (db, data) => ({
  ...db,
  registrations: [
    { ...data, id: genId('R'), status: 'Mới đăng ký', classId: null, createdAt: nowISO() },
    ...db.registrations,
  ],
});

export const updateRegistrationStatus = (db, id, status) => ({
  ...db,
  registrations: db.registrations.map((r) => (r.id === id ? { ...r, status } : r)),
});

/**
 * Xếp lớp cho một đăng ký:
 *  - Nếu đăng ký gắn với học viên có sẵn (studentId) => thêm học viên đó vào lớp.
 *  - Nếu là khách mới => tạo hồ sơ học viên + tài khoản đăng nhập (mật khẩu 123456),
 *    tự liên kết phụ huynh nếu SĐT phụ huynh trùng với phụ huynh đã có.
 */
export function assignRegistrationToClass(db, regId, classId) {
  const reg = db.registrations.find((r) => r.id === regId);
  let next = { ...db };
  let studentId = reg.studentId;

  if (!studentId) {
    const existingUser = db.users.find((u) => u.email.toLowerCase() === reg.email.toLowerCase() && u.role === 'student');
    if (existingUser) {
      studentId = existingUser.refId;
    } else {
      studentId = `S${String(db.students.length + 1).padStart(2, '0')}-${Date.now().toString(36).slice(-3)}`;
      const parent = reg.parentPhone
        ? db.parents.find((p) => p.phone.replace(/\s/g, '') === reg.parentPhone.replace(/\s/g, ''))
        : null;
      next.students = [
        ...db.students,
        {
          id: studentId, name: reg.name, gender: '', dob: reg.dob, phone: reg.phone, email: reg.email,
          parentId: parent ? parent.id : null, parentPhone: reg.parentPhone || '', status: 'Đang học', joinedAt: nowISO().slice(0, 10),
        },
      ];
      next.users = [
        ...db.users,
        { id: `U-${studentId}`, email: reg.email, password: DEFAULT_PASSWORD, role: 'student', name: reg.name, refId: studentId },
      ];
      if (parent) {
        next.parents = db.parents.map((p) => (p.id === parent.id ? { ...p, childIds: [...p.childIds, studentId] } : p));
      }
    }
  }

  next = addStudentToClass(next, classId, studentId);
  next.registrations = next.registrations.map((r) => (r.id === regId ? { ...r, status: 'Đã xếp lớp', classId, studentId } : r));
  return next;
}

/* ---------- Lớp học ---------- */
export const createClass = (db, data) => ({
  ...db,
  classes: [...db.classes, { ...data, id: genId('C'), studentIds: [], pattern: [] }],
});
export const updateClass = (db, id, data) => ({ ...db, classes: db.classes.map((c) => (c.id === id ? { ...c, ...data } : c)) });
export const deleteClass = (db, id) => ({
  ...db,
  classes: db.classes.filter((c) => c.id !== id),
  sessions: db.sessions.filter((s) => s.classId !== id),
});

export function addStudentToClass(db, classId, studentId) {
  return {
    ...db,
    classes: db.classes.map((c) =>
      c.id === classId && !c.studentIds.includes(studentId) ? { ...c, studentIds: [...c.studentIds, studentId] } : c,
    ),
    // Học viên được xếp lớp => chuyển trạng thái "Đang học"
    students: db.students.map((s) => (s.id === studentId ? { ...s, status: 'Đang học' } : s)),
  };
}

export const removeStudentFromClass = (db, classId, studentId) => ({
  ...db,
  classes: db.classes.map((c) => (c.id === classId ? { ...c, studentIds: c.studentIds.filter((x) => x !== studentId) } : c)),
});

/* ---------- Học viên ---------- */
export const updateStudent = (db, id, data) => ({ ...db, students: db.students.map((s) => (s.id === id ? { ...s, ...data } : s)) });
