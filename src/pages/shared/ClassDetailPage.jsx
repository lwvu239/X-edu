// ===== CHI TIẾT LỚP HỌC =====
// - Giảng viên: thao tác đầy đủ (đăng học liệu, giao bài, điểm danh, chấm & công bố điểm) — chỉ với lớp được phân công.
// - Quản lý đào tạo: readOnly = true => chỉ xem.
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Eye } from 'lucide-react';
import { PageHeader, Tabs } from '../../components/ui';
import { Forbidden } from '../../components/RequireRole';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { byId, ungradedCount } from '../../services/selectors';
import OverviewTab from '../../components/classDetail/OverviewTab';
import LearningTab from '../../components/classDetail/LearningTab';
import AttendanceTab from '../../components/classDetail/AttendanceTab';
import ResultsTab from '../../components/classDetail/ResultsTab';

export default function ClassDetailPage({ readOnly = false }) {
  const { classId } = useParams();
  const { user } = useAuth();
  const { db } = useData();
  const [tab, setTab] = useState('overview');
  const cls = byId(db.classes, classId);
  const back = readOnly ? '/admin/classes' : '/teacher/classes';

  if (!cls) return <Forbidden home={back} message="Lớp học không tồn tại hoặc đã bị xóa." />;
  // Giảng viên chỉ được xem lớp mình được phân công
  if (user.role === 'teacher' && cls.teacherId !== user.refId) {
    return <Forbidden home="/teacher/classes" message="Bạn không được phân công giảng dạy lớp này." />;
  }

  const tabs = [
    { key: 'overview', label: 'Tổng quan' },
    { key: 'learning', label: 'Học tập & Bài tập' },
    { key: 'attendance', label: 'Điểm danh' },
    { key: 'results', label: 'Bài nộp & Kết quả', count: ungradedCount(db, [cls.id]) },
  ];

  return (
    <div>
      <Link to={back} className="mb-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-blue-600">
        <ArrowLeft className="h-4 w-4" /> Danh sách lớp
      </Link>
      <PageHeader
        title={`${cls.code} · ${cls.name}`}
        subtitle={`Giảng viên: ${byId(db.teachers, cls.teacherId)?.name || 'Chưa phân công'} · Sĩ số: ${cls.studentIds.length}/${cls.maxSize}`}
        actions={readOnly && (
          <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-3 py-1.5 text-sm font-medium text-amber-700">
            <Eye className="h-4 w-4" /> Chế độ chỉ xem
          </span>
        )}
      />
      <Tabs tabs={tabs} active={tab} onChange={setTab} />
      {tab === 'overview' && <OverviewTab cls={cls} />}
      {tab === 'learning' && <LearningTab cls={cls} readOnly={readOnly} />}
      {tab === 'attendance' && <AttendanceTab cls={cls} readOnly={readOnly} />}
      {tab === 'results' && <ResultsTab cls={cls} readOnly={readOnly} />}
    </div>
  );
}
