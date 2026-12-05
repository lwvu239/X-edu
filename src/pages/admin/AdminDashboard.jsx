// ===== DASHBOARD TỔNG QUAN (Quản lý đào tạo) =====
import { Link } from 'react-router-dom';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LineChart, Line, LabelList } from 'recharts';
import { Users, BookOpen, CalendarCheck, FileClock, Download, UserPlus, MessageSquare, ArrowRight } from 'lucide-react';
import { PageHeader, StatCard, DemoBadge, StatusBadge, EmptyState } from '../../components/ui';
import { useData } from '../../context/DataContext';
import { useUI } from '../../context/UIContext';
import { attendanceRate, byId, classStats, studentAttendance, studentAvgScore, ungradedCount, weeklyAttendance, classesOfStudent } from '../../services/selectors';
import { downloadCSV } from '../../utils/helpers';
import { fmtDateTime, today } from '../../utils/date';

export default function AdminDashboard() {
  const { db } = useData();
  const { toast } = useUI();

  const activeStudents = db.students.filter((s) => s.status === 'Đang học').length;
  const allRecords = db.attendance.flatMap((a) => a.records);
  const stats = db.classes.map((c) => classStats(db, c));
  const sizeData = stats.map((c) => ({ name: c.code, 'Sĩ số': c.size }));
  const weekly = weeklyAttendance(db);
  const newRegs = db.registrations.filter((r) => r.status === 'Mới đăng ký');
  const openFeedback = db.feedbacks.filter((f) => f.status !== 'Đã xử lý');
  const todaySessions = db.sessions.filter((s) => s.date === today()).sort((a, b) => a.start.localeCompare(b.start));

  // Xuất báo cáo CSV từ dữ liệu hiện tại (giả lập chức năng báo cáo)
  const exportReport = () => {
    const rows = [['Mã HV', 'Họ tên', 'Lớp', 'Trạng thái', 'Chuyên cần (%)', 'Điểm TB']];
    db.students.forEach((s) => {
      rows.push([
        s.id, s.name, classesOfStudent(db, s.id).map((c) => c.code).join(' | ') || '—', s.status,
        attendanceRate(studentAttendance(db, s.id)) ?? '', studentAvgScore(db, s.id) ?? '',
      ]);
    });
    downloadCSV(`bao-cao-dao-tao-${today()}.csv`, rows);
    toast.success('Đã xuất báo cáo CSV (demo)');
  };

  return (
    <div>
      <PageHeader
        title="Tổng quan đào tạo"
        subtitle="Số liệu cập nhật theo thời gian thực từ dữ liệu hệ thống"
        actions={<button className="btn btn-primary" onClick={exportReport}><Download className="h-4 w-4" /> Xuất báo cáo <DemoBadge /></button>}
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Users} label="Tổng học viên" value={db.students.length} hint={`${activeStudents} đang học`} tone="blue" />
        <StatCard icon={BookOpen} label="Số lớp" value={db.classes.length} hint={`${db.teachers.length} giảng viên`} tone="violet" />
        <StatCard icon={CalendarCheck} label="Tỷ lệ chuyên cần" value={`${attendanceRate(allRecords) ?? 0}%`} hint="Có mặt + đi muộn" tone="green" />
        <StatCard icon={FileClock} label="Bài chưa chấm" value={ungradedCount(db)} hint="Đã nộp, chưa có điểm" tone="amber" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h3 className="font-semibold text-slate-900">Sĩ số theo lớp</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sizeData} margin={{ top: 20, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#f1f5f9' }} />
                <Bar dataKey="Sĩ số" fill="#2563eb" radius={[6, 6, 0, 0]} maxBarSize={48}>
                  <LabelList dataKey="Sĩ số" position="top" style={{ fontSize: 12, fill: '#334155' }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-slate-900">Tỷ lệ chuyên cần theo tuần (%)</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weekly} margin={{ top: 20, right: 16, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} ticks={[0, 20, 40, 60, 80, 100]} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v) => [`${v}%`, 'Chuyên cần']} />
                <Line type="linear" dataKey="rate" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4, fill: '#2563eb' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-semibold text-slate-900"><UserPlus className="h-4 w-4 text-blue-600" /> Đăng ký mới ({newRegs.length})</h3>
            <Link to="/admin/packages" className="text-sm font-medium text-blue-600 hover:underline">Xử lý</Link>
          </div>
          {newRegs.length === 0 ? <EmptyState title="Không có đăng ký mới" /> : (
            <ul className="mt-3 divide-y divide-slate-100">
              {newRegs.slice(0, 5).map((r) => (
                <li key={r.id} className="py-2.5">
                  <p className="text-sm font-medium text-slate-800">{r.name}</p>
                  <p className="text-xs text-slate-500">{byId(db.packages, r.packageId)?.name} · {fmtDateTime(r.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-semibold text-slate-900"><MessageSquare className="h-4 w-4 text-blue-600" /> Phản hồi cần xử lý ({openFeedback.length})</h3>
            <Link to="/admin/feedback" className="text-sm font-medium text-blue-600 hover:underline">Xem</Link>
          </div>
          {openFeedback.length === 0 ? <EmptyState title="Đã xử lý hết phản hồi" /> : (
            <ul className="mt-3 divide-y divide-slate-100">
              {openFeedback.slice(0, 5).map((f) => (
                <li key={f.id} className="flex items-start justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800">{f.title}</p>
                    <p className="text-xs text-slate-500">{f.senderName} · {f.type}</p>
                  </div>
                  <StatusBadge status={f.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">Ca học hôm nay</h3>
            <Link to="/admin/schedule" className="text-sm font-medium text-blue-600 hover:underline">Lịch tuần</Link>
          </div>
          {todaySessions.length === 0 ? <EmptyState title="Hôm nay không có ca học" /> : (
            <ul className="mt-3 divide-y divide-slate-100">
              {todaySessions.map((s) => {
                const c = byId(db.classes, s.classId);
                return (
                  <li key={s.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <p className="text-sm font-medium text-slate-800">{c?.code} · {c?.name}</p>
                      <p className="text-xs text-slate-500">{s.start}-{s.end} · {s.room === 'Online' ? 'Online' : `Phòng ${s.room}`}</p>
                    </div>
                    <Link to={`/admin/classes/${s.classId}`} aria-label="Xem lớp"><ArrowRight className="h-4 w-4 text-slate-400" /></Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Bảng tổng hợp theo lớp */}
      <div className="card mt-6 overflow-hidden">
        <h3 className="px-5 pt-5 font-semibold text-slate-900">Tổng hợp theo lớp</h3>
        <div className="table-wrap mt-3">
          <table className="table">
            <thead><tr><th>Lớp</th><th>Giảng viên</th><th>Sĩ số</th><th>Chuyên cần</th><th>Điểm TB</th><th>Chưa chấm</th></tr></thead>
            <tbody>
              {stats.map((c) => (
                <tr key={c.id}>
                  <td><Link to={`/admin/classes/${c.id}`} className="font-medium text-blue-700 hover:underline">{c.code} · {c.name}</Link></td>
                  <td>{c.teacher?.name || '—'}</td>
                  <td>{c.size}/{c.maxSize}</td>
                  <td>{c.attendance !== null ? `${c.attendance}%` : '—'}</td>
                  <td>{c.avgScore ?? '—'}</td>
                  <td>{c.ungraded}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
