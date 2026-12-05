// ===== THỐNG KÊ LỚP DẠY (Giảng viên) =====
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { Download } from 'lucide-react';
import { PageHeader, DemoBadge, EmptyState, ProgressBar } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useUI } from '../../context/UIContext';
import { attendanceRate, byId, classesOfTeacher, classStats } from '../../services/selectors';
import { average, downloadCSV } from '../../utils/helpers';
import { today } from '../../utils/date';

export default function TeacherStatsPage() {
  const { user } = useAuth();
  const { db } = useData();
  const { toast } = useUI();
  const classes = classesOfTeacher(db, user.refId).map((c) => classStats(db, c));
  const chartData = classes.map((c) => ({ name: c.code, 'Chuyên cần (%)': c.attendance ?? 0, 'Điểm TB (x10)': c.avgScore ? c.avgScore * 10 : 0 }));

  // Thống kê chi tiết từng học viên trong các lớp
  const rows = classes.flatMap((c) =>
    c.studentIds.map((sid) => {
      const st = byId(db.students, sid);
      const recs = db.attendance.filter((a) => a.classId === c.id).flatMap((a) => a.records.filter((r) => r.studentId === sid));
      const aIds = db.assignments.filter((a) => a.classId === c.id).map((a) => a.id);
      const scores = db.submissions.filter((s) => s.studentId === sid && aIds.includes(s.assignmentId) && s.score !== null).map((s) => s.score);
      return { key: `${c.id}-${sid}`, cls: c.code, name: st?.name, rate: attendanceRate(recs), avg: average(scores), submitted: db.submissions.filter((s) => s.studentId === sid && aIds.includes(s.assignmentId)).length, total: aIds.length };
    }),
  );

  const exportCSV = () => {
    downloadCSV(`thong-ke-lop-day-${today()}.csv`, [
      ['Lớp', 'Học viên', 'Chuyên cần (%)', 'Điểm TB', 'Bài đã nộp'],
      ...rows.map((r) => [r.cls, r.name, r.rate ?? '', r.avg ?? '', `${r.submitted}/${r.total}`]),
    ]);
    toast.success('Đã xuất file thống kê (demo)');
  };

  return (
    <div>
      <PageHeader
        title="Thống kê lớp dạy"
        subtitle="Chuyên cần và điểm trung bình theo lớp và từng học viên"
        actions={<button className="btn btn-secondary" onClick={exportCSV}><Download className="h-4 w-4" /> Xuất CSV <DemoBadge /></button>}
      />
      {classes.length === 0 ? <div className="card"><EmptyState title="Chưa có lớp để thống kê" /></div> : (
        <>
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="card p-5 lg:col-span-3">
              <h3 className="font-semibold text-slate-900">So sánh các lớp</h3>
              <p className="text-xs text-slate-500">Điểm TB được nhân 10 để cùng thang với tỷ lệ chuyên cần</p>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{ fill: '#f1f5f9' }} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="Chuyên cần (%)" fill="#2563eb" radius={[6, 6, 0, 0]} maxBarSize={40} />
                    <Bar dataKey="Điểm TB (x10)" fill="#93c5fd" radius={[6, 6, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="card p-5 lg:col-span-2">
              <h3 className="font-semibold text-slate-900">Tóm tắt theo lớp</h3>
              <ul className="mt-4 space-y-4">
                {classes.map((c) => (
                  <li key={c.id}>
                    <div className="flex justify-between text-sm"><span className="font-medium">{c.code} · {c.name}</span><span className="text-slate-500">Điểm TB: <b className="text-blue-700">{c.avgScore ?? '—'}</b></span></div>
                    <div className="mt-1.5 flex items-center gap-2"><ProgressBar value={c.attendance} /><span className="w-12 text-right text-xs">{c.attendance ?? '—'}%</span></div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="card mt-6 overflow-hidden">
            <h3 className="px-5 pt-5 font-semibold text-slate-900">Chi tiết học viên</h3>
            <div className="table-wrap mt-3">
              <table className="table">
                <thead><tr><th>Lớp</th><th>Học viên</th><th>Chuyên cần</th><th>Điểm TB</th><th>Bài đã nộp</th></tr></thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.key}>
                      <td>{r.cls}</td>
                      <td className="font-medium">{r.name}</td>
                      <td className={r.rate !== null && r.rate < 80 ? 'font-semibold text-red-600' : ''}>{r.rate !== null ? `${r.rate}%` : '—'}</td>
                      <td className="font-semibold text-blue-700">{r.avg ?? '—'}</td>
                      <td>{r.submitted}/{r.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
