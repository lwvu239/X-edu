// ===== HỖ TRỢ & PHẢN HỒI (Quản lý đào tạo tiếp nhận và xử lý) =====
import { useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { PageHeader, SearchInput, Modal, Field, StatusBadge, EmptyState, Badge, DemoBadge } from '../../components/ui';
import { useData } from '../../context/DataContext';
import { useUI } from '../../context/UIContext';
import { FEEDBACK_STATUS, ROLES } from '../../data/constants';
import { byId } from '../../services/selectors';
import { matchSearch } from '../../utils/helpers';
import { fmtDateTime } from '../../utils/date';

const ROLE_COLOR = { student: 'green', parent: 'amber', teacher: 'violet' };

export default function FeedbackAdminPage() {
  const { db } = useData();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [role, setRole] = useState('');
  const [viewing, setViewing] = useState(null);

  const list = db.feedbacks.filter((f) => (!status || f.status === status) && (!role || f.role === role) && matchSearch(search, f.title, f.senderName, f.type));
  const counts = FEEDBACK_STATUS.map((s) => [s, db.feedbacks.filter((f) => f.status === s).length]);

  return (
    <div>
      <PageHeader title="Hỗ trợ & Phản hồi" subtitle="Tiếp nhận phản hồi từ học viên, phụ huynh, giảng viên và cập nhật trạng thái xử lý" />
      <div className="mb-4 grid grid-cols-3 gap-3">
        {counts.map(([s, n]) => (
          <button key={s} onClick={() => setStatus(status === s ? '' : s)} className={`card p-4 text-left transition ${status === s ? 'ring-2 ring-blue-500' : ''}`}>
            <p className="text-xs text-slate-500">{s}</p>
            <p className="text-2xl font-bold text-slate-900">{n}</p>
          </button>
        ))}
      </div>
      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
          <SearchInput value={search} onChange={setSearch} placeholder="Tìm tiêu đề, người gửi..." />
          <select className="input sm:w-44" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Mọi trạng thái</option>
            {FEEDBACK_STATUS.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select className="input sm:w-44" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="">Mọi người gửi</option>
            {['student', 'parent', 'teacher'].map((r) => <option key={r} value={r}>{ROLES[r].label}</option>)}
          </select>
        </div>
        {list.length === 0 ? <EmptyState icon={MessageSquare} title="Không có phản hồi" /> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Tiêu đề</th><th>Người gửi</th><th>Loại</th><th>Thời gian</th><th>Trạng thái</th><th /></tr></thead>
              <tbody>
                {list.map((f) => (
                  <tr key={f.id}>
                    <td className="max-w-xs"><p className="truncate font-medium text-slate-800">{f.title}</p>{f.studentId && <p className="text-xs text-slate-500">HV: {byId(db.students, f.studentId)?.name}</p>}</td>
                    <td><p className="whitespace-nowrap">{f.senderName}</p><Badge color={ROLE_COLOR[f.role]}>{ROLES[f.role]?.label}</Badge></td>
                    <td className="whitespace-nowrap">{f.type}</td>
                    <td className="whitespace-nowrap">{fmtDateTime(f.createdAt)}</td>
                    <td><StatusBadge status={f.status} /></td>
                    <td><button className="btn btn-secondary btn-sm" onClick={() => setViewing(f)}>Xử lý</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {viewing && <FeedbackModal fb={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}

function FeedbackModal({ fb, onClose }) {
  const { actions } = useData();
  const { toast } = useUI();
  const [status, setStatus] = useState(fb.status === 'Mới' ? 'Đang xử lý' : fb.status);
  const [response, setResponse] = useState(fb.response);

  const save = () => {
    actions.updateFeedback(fb.id, { status, response: response.trim() });
    toast.success('Đã cập nhật phản hồi. Người gửi sẽ thấy trạng thái mới.');
    onClose();
  };

  return (
    <Modal
      open onClose={onClose} title="Xử lý phản hồi"
      footer={<><button className="btn btn-secondary" onClick={onClose}>Đóng</button><button className="btn btn-primary" onClick={save}>Lưu</button></>}
    >
      <div className="rounded-xl bg-slate-50 p-4">
        <p className="font-semibold text-slate-900">{fb.title}</p>
        <p className="mt-1 text-xs text-slate-500">{fb.senderName} ({ROLES[fb.role]?.label}) · {fb.type} · {fmtDateTime(fb.createdAt)}</p>
        <p className="mt-3 text-sm text-slate-700">{fb.content}</p>
      </div>
      <div className="mt-4 grid gap-4">
        <Field label="Trạng thái xử lý">
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
            {FEEDBACK_STATUS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Nội dung phản hồi cho người gửi">
          <textarea className="input" rows={3} value={response} onChange={(e) => setResponse(e.target.value)} placeholder="VD: Trung tâm đã ghi nhận và..." />
        </Field>
        <p className="flex items-center gap-2 text-xs text-slate-500">Thông báo qua email/SMS cho người gửi sẽ được gửi tự động <DemoBadge /></p>
      </div>
    </Modal>
  );
}
