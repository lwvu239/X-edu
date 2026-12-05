// ===== LỊCH GIẢNG DẠY (Giảng viên) =====
import { Link } from 'react-router-dom';
import { CalendarClock, MapPin, Video, ArrowRight } from 'lucide-react';
import { PageHeader, EmptyState } from '../../components/ui';
import WeekSchedule from '../../components/WeekSchedule';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { byId, classesOfTeacher, sessionsOfClasses } from '../../services/selectors';
import { fmtDate, today, weekdayLabel } from '../../utils/date';

export default function TeacherSchedulePage() {
  const { user, profile } = useAuth();
  const { db } = useData();
  const classes = classesOfTeacher(db, user.refId);
  const sessions = sessionsOfClasses(db, classes.map((c) => c.id));
  const upcoming = sessions.filter((s) => s.date >= today()).sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start)).slice(0, 4);

  return (
    <div>
      <PageHeader title={`Xin chào, ${profile?.name}`} subtitle={`Bạn đang phụ trách ${classes.length} lớp học`} />

      <div className="mb-6 grid gap-4 lg:grid-cols-3">
        {/* Danh sách lớp & sĩ số */}
        <div className="card p-5 lg:col-span-2">
          <h3 className="font-semibold text-slate-900">Lớp được phân công</h3>
          {classes.length === 0 ? <EmptyState title="Chưa được phân công lớp nào" /> : (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {classes.map((c) => (
                <Link key={c.id} to={`/teacher/classes/${c.id}`} className="group rounded-xl border border-slate-200 p-4 transition hover:border-blue-300 hover:bg-blue-50/40">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-slate-800">{c.code} · {c.name}</p>
                    <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-blue-600" />
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                    {c.room === 'Online' ? <Video className="h-3.5 w-3.5" /> : <MapPin className="h-3.5 w-3.5" />}
                    {c.room === 'Online' ? 'Online' : `Phòng ${c.room}`} · Sĩ số {c.studentIds.length}/{c.maxSize}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
        {/* Ca dạy sắp tới */}
        <div className="card p-5">
          <h3 className="flex items-center gap-2 font-semibold text-slate-900"><CalendarClock className="h-4 w-4 text-blue-600" /> Ca dạy sắp tới</h3>
          <ul className="mt-3 space-y-3">
            {upcoming.length === 0 && <li className="text-sm text-slate-500">Không có ca dạy sắp tới</li>}
            {upcoming.map((s) => {
              const c = byId(db.classes, s.classId);
              return (
                <li key={s.id} className="rounded-xl bg-slate-50 p-3 text-sm">
                  <p className="font-medium text-slate-800">{weekdayLabel(s.date)}, {fmtDate(s.date)} · {s.start}-{s.end}</p>
                  <p className="text-slate-500">{c?.code} · {s.room === 'Online' ? 'Online' : `Phòng ${s.room}`}{s.type === 'Học bù' ? ' · Học bù' : ''}</p>
                  {(s.onlineLink || c?.onlineLink) && (
                    <a href={s.onlineLink || c.onlineLink} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline">
                      <Video className="h-3 w-3" /> Mở link lớp online
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <WeekSchedule sessions={sessions} db={db} showJoin />
    </div>
  );
}
