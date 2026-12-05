// ===== TIỆN ÍCH NGÀY GIỜ =====
// Quy ước: ngày lưu dạng 'YYYY-MM-DD', thời điểm lưu dạng 'YYYY-MM-DDTHH:mm'
// => có thể so sánh trực tiếp bằng chuỗi, tránh lỗi múi giờ.
import { DEMO_TODAY } from '../data/config';

const pad = (n) => String(n).padStart(2, '0');

export const parseDate = (s) => {
  const [y, m, d] = s.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const toISODate = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export const addDays = (s, n) => {
  const d = parseDate(s);
  d.setDate(d.getDate() + n);
  return toISODate(d);
};
// Thứ 2 của tuần chứa ngày s
export const startOfWeek = (s) => {
  const d = parseDate(s);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return toISODate(d);
};
export const weekDays = (monday) => Array.from({ length: 7 }, (_, i) => addDays(monday, i));
export const weekdayOf = (s) => parseDate(s).getDay(); // 0 = CN
export const weekdayLabel = (s) => {
  const d = weekdayOf(s);
  return d === 0 ? 'Chủ nhật' : `Thứ ${d + 1}`;
};
export const fmtDate = (s) => (s ? `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}` : '');
export const fmtShort = (s) => (s ? `${s.slice(8, 10)}/${s.slice(5, 7)}` : '');
export const fmtDateTime = (s) => (s ? `${s.slice(11, 16)} ${fmtDate(s)}` : '');

export const today = () => DEMO_TODAY;
// Thời điểm hiện tại = ngày demo + giờ thật của máy
export const nowISO = () => {
  const d = new Date();
  return `${DEMO_TODAY}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
export const timeOverlap = (aStart, aEnd, bStart, bEnd) => aStart < bEnd && bStart < aEnd;
