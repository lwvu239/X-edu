// ===== TIẾN ĐỘ HỌC TẬP CỦA 1 HỌC VIÊN =====
// Dùng chung cho: Học viên (Kết quả học tập) và Phụ huynh (Tiến độ của con) — chỉ xem.
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { CalendarCheck, Star, ClipboardCheck, AlertCircle, MessageSquareQuote } from 'lucide-react';
import { useData } from '../context/DataContext';
import { StatCard, Badge, EmptyState } from './ui';
import AttendanceHistory from './AttendanceHistory';
import {
  assignmentStatus, attendanceRate, byId, classesOfStudent, publishedScores, studentAttendance, studentAvgScore,
} from '../services/selectors';
import { fmtDateTime, fmtShort } from '../utils/date';

export default function StudentProgress({ studentId }) {
  const { db } = useData();
  const classIds = classesOfStudent(db, studentId).map((c) => c.id);
  const assignments = db.assignments
    .filter((a) => classIds.includes(a.classId))
    .sort((a, b) => b.deadline.localeCompare(a.deadline));
  const statuses = assignments.map((a) => ({ a, ...assignmentStatus(db, a, studentId) }));
  const attendance = studentAttendance(db, studentId);
  const rate = attendanceRate(attendance);
  const avg = studentAvgScore(db, studentId);
  const scores = publishedScores(db, studentId);
  const chartData = scores.map((s, i) => ({ name: `Bài ${i + 1}`, title: s.assignment.title, date: fmtShort(s.assignment.deadline), score: s.score }));
  const submitted = statuses.filter((x) => x.sub).length;
  const overdue = statuses.filter((x) => x.label === 'Trễ hạn').length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={CalendarCheck} label="Tỷ lệ chuyên cần" value={rate !== null ? `${rate}%` : '—'} hint={`${attendance.length} buổi đã điểm danh`} tone="green" />
        <StatCard icon={Star} label="Điểm trung bình" value={avg ?? '—'} hint="Thang điểm 10" tone="amber" />
        <StatCard icon={ClipboardCheck} label="Bài đã nộp" value={`${submitted}/${assignments.length}`} tone="blue" />
        <StatCard icon={AlertCircle} label="Bài trễ hạn" value={overdue} hint="Chưa nộp khi hết hạn" tone="red" />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Biểu đồ tiến bộ */}
        <div className="card p-5 lg:col-span-3">
          <h3 className="font-semibold text-slate-900">Biểu đồ tiến bộ</h3>
          <p className="text-xs text-slate-500">Điểm các bài đã được công bố, theo thứ tự hạn nộp</p>
          {chartData.length === 0 ? (
            <EmptyState title="Chưa có điểm được công bố" />
          ) : (
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 10]} ticks={[0, 2, 4, 6, 8, 10]} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(v) => [v, 'Điểm']} labelFormatter={(_, p) => p?.[0]?.payload?.title || ''} />
                  <Line type="linear" dataKey="score" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4, fill: '#2563eb' }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Nhận xét mới nhất của giảng viên */}
        <div className="card p-5 lg:col-span-2">
          <h3 className="flex items-center gap-2 font-semibold text-slate-900">
            <MessageSquareQuote className="h-4 w-4 text-blue-600" /> Nhận xét của giảng viên
          </h3>
          <div className="mt-3 space-y-3">
            {scores.filter((s) => s.comment).length === 0 && <p className="text-sm text-slate-500">Chưa có nhận xét.</p>}
            {[...scores].reverse().filter((s) => s.comment).slice(0, 4).map((s) => (
              <div key={s.id} className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs font-medium text-slate-500">{s.assignment.title}</p>
                <p className="mt-1 text-sm text-slate-700">“{s.comment}”</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bảng bài tập & điểm */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4">
          <h3 className="font-semibold text-slate-900">Bài tập, bài test & điểm</h3>
        </div>
        {assignments.length === 0 ? (
          <EmptyState title="Chưa có bài tập nào" />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Bài</th><th>Lớp</th><th>Hạn nộp</th><th>Trạng thái</th><th>Điểm</th><th>Nhận xét</th></tr>
              </thead>
              <tbody>
                {statuses.map(({ a, sub, label, color }) => (
                  <tr key={a.id}>
                    <td>
                      <p className="font-medium text-slate-800">{a.title}</p>
                      <Badge color={a.type === 'Bài test' ? 'violet' : 'blue'}>{a.type}</Badge>
                    </td>
                    <td className="whitespace-nowrap">{byId(db.classes, a.classId)?.code}</td>
                    <td className="whitespace-nowrap">{fmtDateTime(a.deadline)}</td>
                    <td><Badge color={color}>{label}</Badge></td>
                    <td className="whitespace-nowrap">
                      {sub?.published && sub.score !== null ? (
                        <span className="text-base font-bold text-blue-700">{sub.score}</span>
                      ) : sub ? (
                        <span className="text-xs text-slate-500">Chờ chấm</span>
                      ) : '—'}
                    </td>
                    <td className="max-w-xs text-slate-600">{sub?.published ? sub.comment || '—' : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AttendanceHistory records={attendance} />
    </div>
  );
}
