// ===== DỮ LIỆU MẪU: LỚP HỌC (4) =====
// pattern: lịch học lặp lại hằng tuần (weekday: 1 = Thứ 2 ... 6 = Thứ 7, 0 = Chủ nhật)
// dùng để sinh tự động các ca học trong file index.js
export const classes = [
  {
    id: 'C1', code: 'IF-01', name: 'IELTS Foundation 01', packageId: 'P1', teacherId: 'T1',
    studentIds: ['S01', 'S02', 'S03', 'S04', 'S05'], maxSize: 12, room: 'P201',
    onlineLink: 'https://meet.google.com/xed-ifou-001', startDate: '2026-11-02', color: 'blue',
    pattern: [{ weekday: 1, start: '18:00', end: '19:30' }, { weekday: 3, start: '18:00', end: '19:30' }, { weekday: 5, start: '18:00', end: '19:30' }],
  },
  {
    id: 'C2', code: 'II-01', name: 'IELTS Intensive 01', packageId: 'P2', teacherId: 'T2',
    studentIds: ['S06', 'S07', 'S08', 'S09', 'S10'], maxSize: 10, room: 'P301',
    onlineLink: '', startDate: '2026-11-03', color: 'violet',
    pattern: [{ weekday: 2, start: '18:00', end: '20:00' }, { weekday: 4, start: '18:00', end: '20:00' }, { weekday: 6, start: '18:00', end: '20:00' }],
  },
  {
    id: 'C3', code: 'GT-01', name: 'Giao tiếp 01 (Online)', packageId: 'P3', teacherId: 'T3',
    studentIds: ['S11', 'S12', 'S13', 'S14'], maxSize: 15, room: 'Online',
    onlineLink: 'https://zoom.us/j/8812345678', startDate: '2026-11-10', color: 'emerald',
    pattern: [{ weekday: 2, start: '19:30', end: '21:00' }, { weekday: 4, start: '19:30', end: '21:00' }],
  },
  {
    id: 'C4', code: 'IF-02', name: 'IELTS Foundation 02', packageId: 'P1', teacherId: 'T1',
    studentIds: ['S15', 'S16', 'S17', 'S18'], maxSize: 12, room: 'P202',
    onlineLink: '', startDate: '2026-11-07', color: 'amber',
    pattern: [{ weekday: 6, start: '08:00', end: '09:30' }, { weekday: 0, start: '08:00', end: '09:30' }],
  },
];
