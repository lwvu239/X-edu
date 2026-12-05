// ===== TRUY VẤN & THỐNG KÊ (chỉ đọc dữ liệu, không thay đổi db) =====
import { average, round1 } from '../utils/helpers';
import { nowISO, startOfWeek, fmtShort } from '../utils/date';

/* ---------- Tra cứu cơ bản ---------- */
export const byId = (list, id) => list.find((x) => x.id === id);
export const classesOfTeacher = (db, teacherId) => db.classes.filter((c) => c.teacherId === teacherId);
export const classesOfStudent = (db, studentId) => db.classes.filter((c) => c.studentIds.includes(studentId));
export const childrenOfParent = (db, parentId) => {
  const parent = byId(db.parents, parentId);
  return parent ? parent.childIds.map((id) => byId(db.students, id)).filter(Boolean) : [];
};
export const sessionsOfClasses = (db, classIds) => db.sessions.filter((s) => classIds.includes(s.classId));

/* ---------- Điểm danh ---------- */
// Tỷ lệ chuyên cần = (Có mặt + Đi muộn) / tổng số lượt điểm danh
export function attendanceRate(records) {
  if (!records.length) return null;
  const ok = records.filter((r) => r.status === 'present' || r.status === 'late').length;
  return round1((ok / records.length) * 100);
}

// Lịch sử điểm danh của một học viên
export function studentAttendance(db, studentId) {
  const list = [];
  db.attendance.forEach((a) => {
    const rec = a.records.find((r) => r.studentId === studentId);
    if (rec) list.push({ ...rec, date: a.date, classId: a.classId, sessionId: a.sessionId });
  });
  return list.sort((x, y) => y.date.localeCompare(x.date));
}

export const classAttendanceRecords = (db, classId) =>
  db.attendance.filter((a) => a.classId === classId).flatMap((a) => a.records);

// Chuyên cần theo tuần (dùng cho biểu đồ)
export function weeklyAttendance(db, classIds) {
  const weeks = {};
  db.attendance
    .filter((a) => !classIds || classIds.includes(a.classId))
    .forEach((a) => {
      const w = startOfWeek(a.date);
      weeks[w] = [...(weeks[w] || []), ...a.records];
    });
  return Object.keys(weeks)
    .sort()
    .map((w) => ({ week: `Tuần ${fmtShort(w)}`, rate: attendanceRate(weeks[w]) }));
}

/* ---------- Bài tập & điểm ---------- */
export const submissionOf = (db, assignmentId, studentId) =>
  db.submissions.find((s) => s.assignmentId === assignmentId && s.studentId === studentId);

// Trạng thái bài tập của học viên: Đã nộp / Nộp muộn / Chưa nộp / Trễ hạn
export function assignmentStatus(db, assignment, studentId) {
  const sub = submissionOf(db, assignment.id, studentId);
  if (sub) {
    const late = sub.submittedAt > assignment.deadline;
    return { sub, label: late ? 'Nộp muộn' : 'Đã nộp', color: late ? 'amber' : 'green' };
  }
  if (nowISO() > assignment.deadline) return { sub: null, label: 'Trễ hạn', color: 'red' };
  return { sub: null, label: 'Chưa nộp', color: 'slate' };
}

// Điểm đã công bố của học viên, sắp theo hạn nộp (dùng cho biểu đồ tiến bộ)
export function publishedScores(db, studentId) {
  return db.submissions
    .filter((s) => s.studentId === studentId && s.published && s.score !== null)
    .map((s) => ({ ...s, assignment: byId(db.assignments, s.assignmentId) }))
    .filter((s) => s.assignment)
    .sort((a, b) => a.assignment.deadline.localeCompare(b.assignment.deadline));
}

export const studentAvgScore = (db, studentId) => average(publishedScores(db, studentId).map((s) => s.score));

export function classAvgScore(db, classId) {
  const ids = db.assignments.filter((a) => a.classId === classId).map((a) => a.id);
  return average(db.submissions.filter((s) => ids.includes(s.assignmentId) && s.score !== null).map((s) => s.score));
}

// Số bài đã nộp nhưng chưa có điểm
export function ungradedCount(db, classIds) {
  const ids = db.assignments.filter((a) => !classIds || classIds.includes(a.classId)).map((a) => a.id);
  return db.submissions.filter((s) => ids.includes(s.assignmentId) && s.score === null).length;
}

/* ---------- Thống kê tổng hợp theo lớp ---------- */
export function classStats(db, cls) {
  return {
    ...cls,
    size: cls.studentIds.length,
    attendance: attendanceRate(classAttendanceRecords(db, cls.id)),
    avgScore: classAvgScore(db, cls.id),
    ungraded: ungradedCount(db, [cls.id]),
    teacher: byId(db.teachers, cls.teacherId),
    pkg: byId(db.packages, cls.packageId),
  };
}
