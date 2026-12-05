// ===== KHÓA HỌC & ĐĂNG KÝ (Học viên) =====
import { useState } from 'react';
import { PageHeader, StatusBadge, EmptyState } from '../../components/ui';
import PackageCards from '../../components/PackageCards';
import RegistrationForm from '../../components/RegistrationForm';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { byId } from '../../services/selectors';
import { fmtDateTime } from '../../utils/date';

export default function CoursesPage() {
  const { user, profile } = useAuth();
  const { db } = useData();
  const [selected, setSelected] = useState(null);
  const parent = profile?.parentId ? byId(db.parents, profile.parentId) : null;
  // Đăng ký của chính học viên (theo mã HV hoặc email)
  const mine = db.registrations.filter((r) => r.studentId === user.refId || r.email === user.email);

  return (
    <div>
      <PageHeader title="Khóa học & Đăng ký" subtitle="Xem các gói học và đăng ký thêm khóa mới" />
      <PackageCards packages={db.packages} onRegister={setSelected} />

      <div className="card mt-8 overflow-hidden">
        <h3 className="px-5 pt-5 font-semibold text-slate-900">Đăng ký của tôi</h3>
        {mine.length === 0 ? <EmptyState title="Bạn chưa có đăng ký nào" /> : (
          <div className="table-wrap mt-3">
            <table className="table">
              <thead><tr><th>Gói học</th><th>Ca dự kiến</th><th>Ngày đăng ký</th><th>Trạng thái</th></tr></thead>
              <tbody>
                {mine.map((r) => (
                  <tr key={r.id}>
                    <td className="font-medium">{byId(db.packages, r.packageId)?.name}</td>
                    <td>{r.preferredShift}</td>
                    <td>{fmtDateTime(r.createdAt)}</td>
                    <td><StatusBadge status={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <RegistrationForm
          pkg={selected}
          onClose={() => setSelected(null)}
          source="Học viên"
          studentId={user.refId}
          initial={{ name: profile.name, dob: profile.dob, phone: profile.phone, email: profile.email, parentPhone: parent?.phone || profile.parentPhone || '' }}
        />
      )}
    </div>
  );
}
