// Tab "Điểm danh": chọn buổi học, tích trạng thái cho từng học viên, ghi chú, "Lưu điểm danh"
import { useState } from 'react';
import { Save, CheckCheck, CalendarX } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useUI } from '../../context/UIContext';
import { Avatar, EmptyState, Badge } from '../ui';
import { ATTENDANCE_STATUS } from '../../data/constants';
import { byId } from '../../services/selectors';
import { fmtDate, fmtDateTime, today, weekdayLabel } from '../../utils/date';

// Màu nút trạng thái khi được chọn
const ACTIVE = {
  present: 'bg-emerald-600 text-white border-emerald-600',
  late: 'bg-amber-500 text-white border-amber-500',
  excused: 'bg-blue-600 text-white border-blue-600',
  absent: 'bg-red-600 text-white border-red-600',
};

export default function AttendanceTab({ cls, readOnly }) {
  const { db } = useData();
  // Chỉ điểm danh các buổi đã/đang diễn ra (tính đến hôm nay)
  const sessions = db.sessions
    .filter((s) => s.classId === cls.id && s.date <= today())
    .sort((a, b) => b.date.localeCompare(a.date) || b.start.localeCompare(a.start));
  const [sessionId, setSessionId] = useState(sessions[0]?.id || '');

  if (sessions.length === 0) return <div className="card"><EmptyState icon={CalendarX} title="Chưa có buổi học nào diễn ra" /></div>;

  const session = byId(db.sessions, sessionId) || sessions[0];
  const isDone = (id) => db.attendance.some((a) => a.sessionId === id);

  return (
    <div className="card p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="text-sm font-medium text-slate-700" htmlFor="session-select">Chọn buổi học:</label>
        <select id="session-select" className="input sm:w-96" value={session.id} onChange={(e) => setSessionId(e.target.value)}>
          {sessions.map((s) => (
            <option key={s.id} value={s.id}>
              {weekdayLabel(s.date)}, {fmtDate(s.date)} ({s.start}-{s.end}){s.type === 'Học bù' ? ' · Học bù' : ''} {isDone(s.id) ? '✓ đã điểm danh' : '• chưa điểm danh'}
            </option>
          ))}
        </select>
      </div>
      {/* key = sessionId => đổi buổi thì form được tạo lại với dữ liệu của buổi đó */}
      <AttendanceEditor key={session.id} cls={cls} session={session} readOnly={readOnly} />
    </div>
  );
}

function AttendanceEditor({ cls, session, readOnly }) {
  const { db, actions } = useData();
  const { toast } = useUI();
  const existing = db.attendance.find((a) => a.sessionId === session.id);
  const students = cls.studentIds.map((id) => byId(db.students, id)).filter(Boolean);

  // Khởi tạo: lấy dữ liệu đã lưu, học viên chưa có thì mặc định "Có mặt"
  const [records, setRecords] = useState(() =>
    Object.fromEntries(
      students.map((st) => {
        const r = existing?.records.find((x) => x.studentId === st.id);
        return [st.id, { status: r?.status || 'present', note: r?.note || '' }];
      }),
    ),
  );
  const update = (id, patch) => setRecords({ ...records, [id]: { ...records[id], ...patch } });

  const save = () => {
    actions.saveAttendance({
      sessionId: session.id, classId: cls.id, date: session.date,
      records: Object.entries(records).map(([studentId, r]) => ({ studentId, ...r })),
    });
    toast.success(`Đã lưu điểm danh buổi ${fmtDate(session.date)}`);
  };

  const summary = Object.values(records).reduce((acc, r) => ({ ...acc, [r.status]: (acc[r.status] || 0) + 1 }), {});

  return (
    <div className="mt-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {Object.entries(ATTENDANCE_STATUS).map(([k, v]) => <Badge key={k} color={v.color}>{v.label}: {summary[k] || 0}</Badge>)}
        </div>
        <p className="text-xs text-slate-500">
          {existing ? `Lưu lần cuối: ${fmtDateTime(existing.savedAt)}` : 'Buổi này chưa được điểm danh'}
        </p>
      </div>

      {students.length === 0 ? (
        <EmptyState title="Lớp chưa có học viên" />
      ) : (
        <div className="table-wrap rounded-xl border border-slate-100">
          <table className="table">
            <thead><tr><th>Học viên</th><th>Trạng thái</th><th>Ghi chú</th></tr></thead>
            <tbody>
              {students.map((st) => (
                <tr key={st.id}>
                  <td>
                    <div className="flex items-center gap-2"><Avatar name={st.name} size="sm" /><span className="whitespace-nowrap font-medium">{st.name}</span></div>
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-1.5">
                      {Object.entries(ATTENDANCE_STATUS).map(([k, v]) => (
                        <button
                          key={k}
                          type="button"
                          disabled={readOnly}
                          onClick={() => update(st.id, { status: k })}
                          className={`whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-medium transition disabled:cursor-default ${
                            records[st.id].status === k ? ACTIVE[k] : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {v.label}
                        </button>
                      ))}
                    </div>
                  </td>
                  <td>
                    <input className="input min-w-[160px] py-1.5" value={records[st.id].note} disabled={readOnly} onChange={(e) => update(st.id, { note: e.target.value })} placeholder="Ghi chú..." />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!readOnly && students.length > 0 && (
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button
            className="btn btn-secondary"
            onClick={() => setRecords(Object.fromEntries(students.map((st) => [st.id, { ...records[st.id], status: 'present' }])))}
          >
            <CheckCheck className="h-4 w-4" /> Tất cả có mặt
          </button>
          <button className="btn btn-primary" onClick={save}><Save className="h-4 w-4" /> Lưu điểm danh</button>
        </div>
      )}
    </div>
  );
}
