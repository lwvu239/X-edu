// ===== TIẾN ĐỘ HỌC TẬP CỦA CON (Phụ huynh — chỉ xem, không có nút nộp bài/làm bài) =====
import { Users } from 'lucide-react';
import { PageHeader, EmptyState } from '../../components/ui';
import StudentProgress from '../../components/StudentProgress';
import { useChild } from './useChild';

export default function ParentProgressPage() {
  const child = useChild();
  if (!child) return <div className="card"><EmptyState icon={Users} title="Tài khoản chưa liên kết học viên" /></div>;
  return (
    <div>
      <PageHeader title={`Tiến độ học tập: ${child.name}`} subtitle="Trạng thái bài tập (Đã nộp / Chưa nộp / Trễ hạn), điểm bài test và nhận xét của giảng viên" />
      <StudentProgress studentId={child.id} />
    </div>
  );
}
