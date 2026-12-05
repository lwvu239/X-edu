// ===== THỜI KHÓA BIỂU DẠNG LƯỚI THEO TUẦN (dùng chung cho 4 vai trò) =====
import { useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, Video, AlertTriangle, User } from 'lucide-react';
import { CLASS_COLORS } from '../data/constants';
import { addDays, fmtDate, fmtShort, startOfWeek, today, weekDays, weekdayLabel } from '../utils/date';
import { byId } from '../services/selectors';

/**
 * props:
 *  - sessions: danh sách ca học cần hiển thị
 *  - db: dữ liệu (để tra lớp, giảng viên)
 *  - conflicts: { sessionId: [lý do] } => tô đỏ ca bị trùng
 *  - onSessionClick: bấm vào ca (Quản lý dùng để sửa)
 *  - showJoin: hiện nút "Vào lớp Online"
 */
export default function WeekSchedule({ sessions, db, conflicts = {}, onSessionClick, showJoin = false, toolbar }) {
  const [monday, setMonday] = useState(startOfWeek(today()));
  const days = weekDays(monday);

  return (
    <div className="card p-4 sm:p-5">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <button className="btn btn-secondary btn-sm" onClick={() => setMonday(addDays(monday, -7))} aria-label="Tuần trước">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => setMonday(startOfWeek(today()))}>Tuần này</button>
          <button className="btn btn-secondary btn-sm" onClick={() => setMonday(addDays(monday, 7))} aria-label="Tuần sau">
            <ChevronRight className="h-4 w-4" />
          </button>
          <span className="ml-1 text-sm font-semibold text-slate-700">
            {fmtDate(days[0])} – {fmtDate(days[6])}
          </span>
        </div>
        {toolbar}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-7 md:gap-2">
        {days.map((d) => {
          const list = sessions.filter((s) => s.date === d).sort((a, b) => a.start.localeCompare(b.start));
          const isToday = d === today();
          return (
            <div key={d} className={`flex min-h-[80px] flex-col rounded-xl border p-2 md:min-h-[220px] ${isToday ? 'border-blue-300 bg-blue-50/40' : 'border-slate-100 bg-slate-50/50'}`}>
              <div className="mb-2 flex items-baseline justify-between px-1 md:flex-col md:items-start">
                <span className={`text-xs font-semibold uppercase ${isToday ? 'text-blue-700' : 'text-slate-500'}`}>{weekdayLabel(d)}</span>
                <span className={`text-sm font-bold ${isToday ? 'text-blue-700' : 'text-slate-800'}`}>{fmtShort(d)}</span>
              </div>
              <div className="flex flex-1 flex-col gap-2">
                {list.length === 0 && <p className="px-1 text-xs text-slate-400">Không có ca</p>}
                {list.map((s) => (
                  <SessionCard key={s.id} s={s} db={db} conflict={conflicts[s.id]} onClick={onSessionClick} showJoin={showJoin} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SessionCard({ s, db, conflict, onClick, showJoin }) {
  const cls = byId(db.classes, s.classId);
  const teacher = cls ? byId(db.teachers, cls.teacherId) : null;
  const color = conflict ? 'bg-red-50 border-red-400 text-red-900' : CLASS_COLORS[cls?.color] || CLASS_COLORS.blue;
  const link = s.onlineLink || cls?.onlineLink;
  // Dùng div + role="button" để có thể chứa thẻ <a> bên trong mà không sai cú pháp HTML
  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick ? () => onClick(s) : undefined}
      onKeyDown={onClick ? (e) => e.key === 'Enter' && onClick(s) : undefined}
      className={`w-full rounded-lg border p-2 text-left text-xs transition ${color} ${onClick ? 'hover:shadow-md' : ''} ${conflict ? 'border-2' : ''} ${onClick ? 'cursor-pointer' : ''}`}
    >
      <p className="font-bold">{s.start} – {s.end}</p>
      <p className="mt-0.5 font-semibold leading-tight">{cls?.code} · {cls?.name}</p>
      <p className="mt-1 flex items-center gap-1 opacity-80">
        {s.room === 'Online' ? <Video className="h-3 w-3" /> : <MapPin className="h-3 w-3" />}
        {s.room === 'Online' ? 'Học online' : `Phòng ${s.room}`}
      </p>
      {teacher && (
        <p className="mt-0.5 flex items-center gap-1 opacity-80">
          <User className="h-3 w-3" /> {teacher.name}
        </p>
      )}
      {s.type === 'Học bù' && <span className="mt-1 inline-block rounded bg-white/70 px-1.5 py-0.5 text-[10px] font-semibold">Học bù</span>}
      {conflict && (
        <p className="mt-1 flex items-start gap-1 font-semibold text-red-700">
          <AlertTriangle className="mt-px h-3 w-3 shrink-0" /> {conflict.join(', ')}
        </p>
      )}
      {showJoin && link && (
        <a
          href={link}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="mt-2 flex items-center justify-center gap-1 rounded-md bg-blue-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-blue-700"
        >
          <Video className="h-3 w-3" /> Vào lớp Online
        </a>
      )}
    </div>
  );
}
