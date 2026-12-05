// ===== LỚP HỌC CỦA TÔI (Giảng viên chỉ thấy lớp được phân công) =====
import { Link } from 'react-router-dom';
import { BookOpen, Users, CalendarCheck, FileClock } from 'lucide-react';
import { PageHeader, EmptyState, Badge } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { classesOfTeacher, classStats } from '../../services/selectors';

export default function TeacherClassesPage() {
  const { user } = useAuth();
  const { db } = useData();
  const classes = classesOfTeacher(db, user.refId).map((c) => classStats(db, c));

  return (
    <div>
      <PageHeader title="Lớp học của tôi" subtitle="Chọn lớp để đăng học liệu, giao bài, điểm danh và chấm điểm" />
      {classes.length === 0 ? <div className="card"><EmptyState icon={BookOpen} title="Bạn chưa được phân công lớp nào" /></div> : (
        <div className="grid gap-4 md:grid-cols-2">
          {classes.map((c) => (
            <div key={c.id} className="card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <Badge color="blue">{c.code}</Badge>
                  <h3 className="mt-2 text-lg font-semibold text-slate-900">{c.name}</h3>
                  <p className="text-sm text-slate-500">{c.pkg?.name} · {c.room === 'Online' ? 'Học online' : `Phòng ${c.room}`}</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl bg-slate-50 p-3"><Users className="mx-auto h-4 w-4 text-blue-600" /><p className="mt-1 font-bold">{c.size}/{c.maxSize}</p><p className="text-xs text-slate-500">Sĩ số</p></div>
                <div className="rounded-xl bg-slate-50 p-3"><CalendarCheck className="mx-auto h-4 w-4 text-emerald-600" /><p className="mt-1 font-bold">{c.attendance ?? '—'}%</p><p className="text-xs text-slate-500">Chuyên cần</p></div>
                <div className="rounded-xl bg-slate-50 p-3"><FileClock className="mx-auto h-4 w-4 text-amber-600" /><p className="mt-1 font-bold">{c.ungraded}</p><p className="text-xs text-slate-500">Chưa chấm</p></div>
              </div>
              <Link to={`/teacher/classes/${c.id}`} className="btn btn-primary mt-5 w-full">Vào lớp</Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
