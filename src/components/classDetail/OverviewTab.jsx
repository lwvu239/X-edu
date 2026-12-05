// Tab "Tổng quan": thông tin lớp + danh sách học viên kèm chuyên cần, điểm TB
import { Users } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { Avatar, EmptyState, ProgressBar } from '../ui';
import { attendanceRate, byId } from '../../services/selectors';
import { average } from '../../utils/helpers';
import { fmtDate } from '../../utils/date';

export default function OverviewTab({ cls }) {
  const { db } = useData();
  const pkg = byId(db.packages, cls.packageId);
  const classAttendance = db.attendance.filter((a) => a.classId === cls.id);
  const assignmentIds = db.assignments.filter((a) => a.classId === cls.id).map((a) => a.id);

  const rows = cls.studentIds.map((id) => {
    const st = byId(db.students, id);
    const recs = classAttendance.flatMap((a) => a.records.filter((r) => r.studentId === id));
    const scores = db.submissions.filter((s) => s.studentId === id && assignmentIds.includes(s.assignmentId) && s.score !== null).map((s) => s.score);
    return { st, rate: attendanceRate(recs), avg: average(scores) };
  }).filter((r) => r.st);

  const info = [
    ['Gói học', pkg?.name || '—'],
    ['Ngày bắt đầu', fmtDate(cls.startDate)],
    ['Phòng học', cls.room === 'Online' ? 'Học online' : cls.room],
    ['Link online', cls.onlineLink || 'Chưa có'],
    ['Số buổi đã điểm danh', classAttendance.length],
    ['Số bài tập đã giao', assignmentIds.length],
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="card p-5">
        <h3 className="font-semibold text-slate-900">Thông tin lớp</h3>
        <dl className="mt-4 space-y-3 text-sm">
          {info.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4">
              <dt className="shrink-0 text-slate-500">{k}</dt>
              <dd className="truncate text-right font-medium text-slate-800">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="card overflow-hidden lg:col-span-2">
        <h3 className="px-5 pt-5 font-semibold text-slate-900">Danh sách học viên ({rows.length})</h3>
        {rows.length === 0 ? (
          <EmptyState icon={Users} title="Lớp chưa có học viên" />
        ) : (
          <div className="table-wrap mt-3">
            <table className="table">
              <thead><tr><th>Học viên</th><th>Điện thoại</th><th className="w-40">Chuyên cần</th><th>Điểm TB</th></tr></thead>
              <tbody>
                {rows.map(({ st, rate, avg }) => (
                  <tr key={st.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <Avatar name={st.name} size="sm" />
                        <div>
                          <p className="font-medium text-slate-800">{st.name}</p>
                          <p className="text-xs text-slate-500">{st.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap">{st.phone}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <ProgressBar value={rate} color={rate >= 80 ? 'bg-emerald-500' : 'bg-amber-500'} />
                        <span className="w-12 text-right text-xs font-medium">{rate !== null ? `${rate}%` : '—'}</span>
                      </div>
                    </td>
                    <td className="font-semibold text-blue-700">{avg ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
