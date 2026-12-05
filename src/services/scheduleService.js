// ===== DỊCH VỤ THỜI KHÓA BIỂU =====
import { genId } from '../utils/helpers';
import { timeOverlap } from '../utils/date';

export const addSession = (db, data) => ({ ...db, sessions: [...db.sessions, { ...data, id: genId('SS') }] });
export const updateSession = (db, id, data) => ({ ...db, sessions: db.sessions.map((s) => (s.id === id ? { ...s, ...data } : s)) });
export const deleteSession = (db, id) => ({ ...db, sessions: db.sessions.filter((s) => s.id !== id) });

/**
 * Kiểm tra xung đột lịch: 2 ca cùng ngày, giờ giao nhau và
 *  - cùng giảng viên => "Trùng giảng viên"
 *  - cùng phòng (trừ Online) => "Trùng phòng"
 * Trả về object: { [sessionId]: ['Trùng giảng viên', ...] }
 */
export function findConflicts(sessions, classes) {
  const teacherOf = Object.fromEntries(classes.map((c) => [c.id, c.teacherId]));
  const result = {};
  const add = (id, reason) => {
    result[id] = result[id] || [];
    if (!result[id].includes(reason)) result[id].push(reason);
  };
  // Nhóm theo ngày để giảm số phép so sánh
  const byDate = {};
  sessions.forEach((s) => (byDate[s.date] = byDate[s.date] || []).push(s));
  Object.values(byDate).forEach((list) => {
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i];
        const b = list[j];
        if (!timeOverlap(a.start, a.end, b.start, b.end)) continue;
        if (teacherOf[a.classId] && teacherOf[a.classId] === teacherOf[b.classId]) {
          add(a.id, 'Trùng giảng viên');
          add(b.id, 'Trùng giảng viên');
        }
        if (a.room && a.room !== 'Online' && a.room === b.room) {
          add(a.id, 'Trùng phòng');
          add(b.id, 'Trùng phòng');
        }
      }
    }
  });
  return result;
}

// Kiểm tra trước khi lưu một ca (dùng trong form thêm/sửa)
export function checkSessionConflict(sessions, classes, draft) {
  const others = sessions.filter((s) => s.id !== draft.id);
  const conflicts = findConflicts([...others, { ...draft, id: '__draft__' }], classes);
  return conflicts.__draft__ || [];
}
