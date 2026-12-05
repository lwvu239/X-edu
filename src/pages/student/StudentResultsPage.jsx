// ===== KẾT QUẢ HỌC TẬP (Học viên) =====
import { Link } from 'react-router-dom';
import { MessageSquare, Award } from 'lucide-react';
import { PageHeader, DemoBadge } from '../../components/ui';
import StudentProgress from '../../components/StudentProgress';
import { useAuth } from '../../context/AuthContext';
import { useUI } from '../../context/UIContext';

export default function StudentResultsPage() {
  const { user } = useAuth();
  const { toast } = useUI();
  return (
    <div>
      <PageHeader
        title="Kết quả học tập"
        subtitle="Chuyên cần, điểm từng bài, nhận xét của giảng viên và biểu đồ tiến bộ"
        actions={
          <>
            <button className="btn btn-secondary" onClick={() => toast.info('Đã gửi yêu cầu đăng ký thi thử IELTS ngày 19/12/2026 (giả lập)')}>
              <Award className="h-4 w-4" /> Đăng ký thi thử <DemoBadge />
            </button>
            <Link to="/student/feedback" className="btn btn-primary"><MessageSquare className="h-4 w-4" /> Góp ý & Hỗ trợ</Link>
          </>
        }
      />
      <StudentProgress studentId={user.refId} />
    </div>
  );
}
