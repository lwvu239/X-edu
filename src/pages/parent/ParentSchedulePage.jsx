// ===== LỊCH HỌC & ĐIỂM DANH CỦA CON (Phụ huynh — chỉ xem) =====
import { Users, CalendarCheck } from 'lucide-react';
import { PageHeader, EmptyState, StatCard, StatusBadge } from '../../components/ui';
import WeekSchedule from '../../components/WeekSchedule';
import AttendanceHistory from '../../components/AttendanceHistory';
import { useData } from '../../context/DataContext';
import { attendanceRate, classesOfStudent, sessionsOfClasses, studentAttendance } from '../../services/selectors';
import { useChild } from './useChild';

export default function ParentSchedulePage() {
  const { db } = useData();
  const child = useChild();
  if (!child) return <div className="card"><EmptyState icon={Users} title="Tài khoản chưa liên kết học viên" /></div>;

  const classes = classesOfStudent(db, child.id);
  const sessions = sessionsOfClasses(db, classes.map((c) => c.id));
  const records = studentAttendance(db, child.id);
  const count = (st) => records.filter((r) => r.status === st).length;

  return (
    <div>
      <PageHeader
        title={`Lịch học & điểm danh: ${child.name}`}
        subtitle={classes.length ? `Lớp: ${classes.map((c) => `${c.code} · ${c.name}`).join(', ')}` : 'Chưa xếp lớp'}
        actions={<StatusBadge status={child.status} />}
      />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={CalendarCheck} label="Tỷ lệ chuyên cần" value={`${attendanceRate(records) ?? '—'}%`} tone="green" />
        <StatCard label="Có mặt" value={count('present')} tone="green" />
        <StatCard label="Đi muộn" value={count('late')} tone="amber" />
        <StatCard label="Vắng (có phép / không phép)" value={`${count('excused')} / ${count('absent')}`} tone="red" />
      </div>
      <WeekSchedule sessions={sessions} db={db} />
      <div className="mt-6"><AttendanceHistory records={records} /></div>
    </div>
  );
}
