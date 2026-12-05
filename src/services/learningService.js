// ===== DỊCH VỤ HỌC TẬP: HỌC LIỆU, BÀI TẬP, BÀI NỘP, ĐIỂM DANH =====
import { genId } from '../utils/helpers';
import { nowISO } from '../utils/date';

/* ---------- Học liệu ---------- */
export const addMaterial = (db, data) => ({ ...db, materials: [{ ...data, id: genId('M'), createdAt: nowISO() }, ...db.materials] });
export const deleteMaterial = (db, id) => ({ ...db, materials: db.materials.filter((m) => m.id !== id) });

/* ---------- Bài tập / bài test ---------- */
export const addAssignment = (db, data) => ({ ...db, assignments: [...db.assignments, { ...data, id: genId('A'), createdAt: nowISO() }] });
export const deleteAssignment = (db, id) => ({
  ...db,
  assignments: db.assignments.filter((a) => a.id !== id),
  submissions: db.submissions.filter((s) => s.assignmentId !== id),
});

/* ---------- Nộp bài (học viên) ---------- */
// Nộp bài tập tự luận/kỹ năng: nếu đã nộp trước đó (chưa chấm) thì ghi đè
export function submitAssignment(db, { assignmentId, studentId, files, note }) {
  const existing = db.submissions.find((s) => s.assignmentId === assignmentId && s.studentId === studentId);
  const data = { assignmentId, studentId, files, note, submittedAt: nowISO(), answers: null, autoScore: null, score: null, comment: '', published: false, gradedAt: null };
  if (existing) {
    return { ...db, submissions: db.submissions.map((s) => (s.id === existing.id ? { ...s, ...data } : s)) };
  }
  return { ...db, submissions: [...db.submissions, { ...data, id: genId('SB') }] };
}

// Chấm tự động bài trắc nghiệm => điểm thang 10, công bố ngay
export function gradeTest(assignment, answers) {
  const correct = assignment.questions.filter((q, i) => answers[i] === q.answer).length;
  return { correct, total: assignment.questions.length, score: Math.round((correct / assignment.questions.length) * 100) / 10 };
}

export function submitTest(db, { assignmentId, studentId, answers }) {
  const assignment = db.assignments.find((a) => a.id === assignmentId);
  const { score } = gradeTest(assignment, answers);
  const now = nowISO();
  return {
    ...db,
    submissions: [
      ...db.submissions.filter((s) => !(s.assignmentId === assignmentId && s.studentId === studentId)),
      { id: genId('SB'), assignmentId, studentId, submittedAt: now, files: [], note: '', answers, autoScore: score, score, comment: '', published: true, gradedAt: now },
    ],
  };
}

/* ---------- Chấm điểm & công bố (giảng viên) ---------- */
export const gradeSubmission = (db, id, { score, comment }) => ({
  ...db,
  submissions: db.submissions.map((s) => (s.id === id ? { ...s, score, comment, gradedAt: nowISO() } : s)),
});

// Công bố tất cả bài đã có điểm của một bài tập
export const publishScores = (db, assignmentId) => ({
  ...db,
  submissions: db.submissions.map((s) => (s.assignmentId === assignmentId && s.score !== null ? { ...s, published: true } : s)),
});

/* ---------- Điểm danh ---------- */
export function saveAttendance(db, { sessionId, classId, date, records }) {
  const existing = db.attendance.find((a) => a.sessionId === sessionId);
  const data = { sessionId, classId, date, records, savedAt: nowISO() };
  if (existing) {
    return { ...db, attendance: db.attendance.map((a) => (a.id === existing.id ? { ...a, ...data } : a)) };
  }
  return { ...db, attendance: [...db.attendance, { ...data, id: genId('AT') }] };
}
