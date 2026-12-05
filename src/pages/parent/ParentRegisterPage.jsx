// ===== ĐĂNG KÝ GÓI HỌC CHO CON (Phụ huynh) =====
import { useState } from 'react';
import { PageHeader, StatusBadge, EmptyState } from '../../components/ui';
import PackageCards from '../../components/PackageCards';
import RegistrationForm from '../../components/RegistrationForm';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { byId, childrenOfParent } from '../../services/selectors';
import { fmtDateTime } from '../../utils/date';
import { useChild } from './useChild';

export default function ParentRegisterPage() {
  const { profile, user } = useAuth();
  const { db } = useData();
  const child = useChild();
  const [selected, setSelected] = useState(null);
  const childIds = childrenOfParent(db, user.refId).map((c) => c.id);
  // Đăng ký liên quan tới các con hoặc dùng SĐT phụ huynh này
  const regs = db.registrations.filter((r) => childIds.includes(r.studentId) || (r.parentPhone && r.parentPhone === profile.phone));

  return (
    <div>
      <PageHeader title="Đăng ký gói học cho con" subtitle={child ? `Thông tin của ${child.name} sẽ được điền sẵn. Đổi con ở thanh phía trên.` : 'Chọn gói học phù hợp'} />
      <PackageCards packages={db.packages} onRegister={setSelected} />

      <div className="card mt-8 overflow-hidden">
        <h3 className="px-5 pt-5 font-semibold text-slate-900">Lịch sử đăng ký</h3>
        {regs.length === 0 ? <EmptyState title="Chưa có đăng ký nào" /> : (
          <div className="table-wrap mt-3">
            <table className="table">
              <thead><tr><th>Học viên</th><th>Gói học</th><th>Ngày đăng ký</th><th>Trạng thái</th></tr></thead>
              <tbody>
                {regs.map((r) => (
                  <tr key={r.id}>
                    <td className="font-medium">{r.name}</td>
                    <td>{byId(db.packages, r.packageId)?.name}</td>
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
          source="Phụ huynh"
          studentId={child?.id || null}
          initial={child ? { name: child.name, dob: child.dob, phone: child.phone, email: child.email, parentPhone: profile.phone } : { parentPhone: profile.phone }}
        />
      )}
    </div>
  );
}
