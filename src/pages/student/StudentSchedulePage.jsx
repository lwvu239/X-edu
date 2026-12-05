// ===== LỊCH HỌC CỦA TÔI (Học viên) =====
import { Link } from 'react-router-dom';
import { Video, MapPin, ClipboardList, GraduationCap } from 'lucide-react';
import { PageHeader, EmptyState, Badge } from '../../components/ui';
import WeekSchedule from '../../components/WeekSchedule';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { assignmentStatus, byId, classesOfStudent, sessionsOfClasses } from '../../services/selectors';
import { fmtDate, fmtDateTime, today, weekdayLabel } from '../../utils/date';

export default function StudentSchedulePage() {
  const { user, profile } = useAuth();
  const { db } = useData();
  const classes = classesOfStudent(db, user.refId);
  const sessions = sessionsOfClasses(db, classes.map((c) => c.id));
  const next = sessions.filter((s) => s.date >= today()).sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))[0];
  const nextCls = next && byId(db.classes, next.classId);
  const todo = db.assignments
    .filter((a) => classes.some((c) => c.id === a.classId))
    .map((a) => ({ a, ...assignmentStatus(db, a, user.refId) }))
    .filter((x) => x.label === 'Chưa nộp')
    .sort((x, y) => x.a.deadline.localeCompare(y.a.deadline));

  if (classes.length === 0) {
    return (
      <div>
        <PageHeader title={`Xin chào, ${profile?.name}`} />
        <div className="card">
          <EmptyState icon={GraduationCap} title="Bạn chưa được xếp lớp" description="Hãy đăng ký một gói học, trung tâm sẽ xác nhận và xếp lớp cho bạn." action={<Link to="/student/courses" className="btn btn-primary">Xem khóa học</Link>} />
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title={`Xin chào, ${profile?.name}`} subtitle={`Lớp đang học: ${classes.map((c) => `${c.code} · ${c.name}`).join(', ')}`} />
      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <div className="card bg-gradient-to-br from-blue-600 to-blue-700 p-5 text-white">
          <p className="text-sm text-blue-100">Buổi học tiếp theo</p>
          {next ? (
            <>
              <p className="mt-1 text-xl font-bold">{weekdayLabel(next.date)}, {fmtDate(next.date)} · {next.start} - {next.end}</p>
              <p className="mt-1 flex items-center gap-1 text-sm text-blue-100">
                {next.room === 'Online' ? <Video className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}
                {nextCls?.code} · {next.room === 'Online' ? 'Học online' : `Phòng ${next.room}`}
              </p>
              {(next.onlineLink || nextCls?.onlineLink) && (
                <a href={next.onlineLink || nextCls.onlineLink} target="_blank" rel="noreferrer" className="btn mt-4 bg-white text-blue-700 hover:bg-blue-50">
                  <Video className="h-4 w-4" /> Vào lớp Online
                </a>
              )}
            </>
          ) : <p className="mt-1">Không có buổi học sắp tới</p>}
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-2 font-semibold text-slate-900"><ClipboardList className="h-4 w-4 text-blue-600" /> Bài cần làm ({todo.length})</p>
            <Link to="/student/assignments" className="text-sm font-medium text-blue-600 hover:underline">Xem tất cả</Link>
          </div>
          <ul className="mt-3 space-y-2">
            {todo.length === 0 && <li className="text-sm text-slate-500">Bạn đã hoàn thành mọi bài tập 🎉</li>}
            {todo.slice(0, 3).map(({ a }) => (
              <li key={a.id} className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 p-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800">{a.title}</p>
                  <p className="text-xs text-slate-500">Hạn: {fmtDateTime(a.deadline)}</p>
                </div>
                <Badge color={a.type === 'Bài test' ? 'violet' : 'blue'}>{a.type}</Badge>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <WeekSchedule sessions={sessions} db={db} showJoin />
    </div>
  );
}
