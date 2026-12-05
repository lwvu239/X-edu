// ===== GỬI PHẢN HỒI / HỖ TRỢ (Giảng viên, Học viên, Phụ huynh) =====
// Phản hồi được đẩy vào trang "Hỗ trợ & Phản hồi" của Quản lý đào tạo.
import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Send, MessageSquare } from 'lucide-react';
import { PageHeader, Field, StatusBadge, EmptyState } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useUI } from '../../context/UIContext';
import { FEEDBACK_TYPES } from '../../data/constants';
import { byId } from '../../services/selectors';
import { fmtDateTime } from '../../utils/date';

const TITLES = {
  teacher: ['Gửi phản hồi', 'Đề xuất đổi lịch, báo sự cố phòng học hoặc góp ý tới bộ phận đào tạo'],
  student: ['Góp ý & Hỗ trợ', 'Gửi câu hỏi, yêu cầu hỗ trợ hoặc góp ý về chất lượng giảng dạy'],
  parent: ['Phản hồi phụ huynh', 'Xin nghỉ phép cho con, đề xuất chuyển ca, góp ý chất lượng giảng dạy'],
};

export default function SendFeedbackPage() {
  const { user, profile } = useAuth();
  const { db, actions } = useData();
  const { toast } = useUI();
  const { childId } = useOutletContext() || {};
  const types = FEEDBACK_TYPES[user.role];
  const [form, setForm] = useState({ type: types[0], title: '', content: '' });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  // Học viên liên quan: chính học viên, hoặc con đang chọn (phụ huynh)
  const studentId = user.role === 'student' ? user.refId : user.role === 'parent' ? childId : null;
  const mine = db.feedbacks.filter((f) => f.userId === user.id);

  const submit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) return toast.error('Vui lòng nhập tiêu đề và nội dung');
    actions.createFeedback({ ...form, userId: user.id, senderName: profile?.name || user.name, role: user.role, studentId });
    setForm({ type: types[0], title: '', content: '' });
    toast.success('Đã gửi phản hồi tới bộ phận đào tạo');
  };

  return (
    <div>
      <PageHeader title={TITLES[user.role][0]} subtitle={TITLES[user.role][1]} />
      <div className="grid gap-6 lg:grid-cols-5">
        <form onSubmit={submit} className="card space-y-4 p-6 lg:col-span-2">
          <h3 className="font-semibold text-slate-900">Tạo phản hồi mới</h3>
          {user.role === 'parent' && studentId && (
            <p className="rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-700">Về học viên: <b>{byId(db.students, studentId)?.name}</b></p>
          )}
          <Field label="Loại phản hồi" required>
            <select className="input" value={form.type} onChange={set('type')}>
              {types.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Tiêu đề" required>
            <input className="input" value={form.title} onChange={set('title')} placeholder="Tóm tắt nội dung" />
          </Field>
          <Field label="Nội dung" required>
            <textarea className="input" rows={5} value={form.content} onChange={set('content')} placeholder="Mô tả chi tiết..." />
          </Field>
          <button type="submit" className="btn btn-primary w-full"><Send className="h-4 w-4" /> Gửi phản hồi</button>
        </form>

        <div className="card lg:col-span-3">
          <h3 className="px-6 pt-5 font-semibold text-slate-900">Phản hồi đã gửi ({mine.length})</h3>
          {mine.length === 0 ? (
            <EmptyState icon={MessageSquare} title="Bạn chưa gửi phản hồi nào" />
          ) : (
            <ul className="divide-y divide-slate-100">
              {mine.map((f) => (
                <li key={f.id} className="px-6 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium text-slate-800">{f.title}</p>
                    <StatusBadge status={f.status} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{f.type} · {fmtDateTime(f.createdAt)}</p>
                  <p className="mt-2 text-sm text-slate-600">{f.content}</p>
                  {f.response && (
                    <p className="mt-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800"><b>Trung tâm phản hồi:</b> {f.response}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
