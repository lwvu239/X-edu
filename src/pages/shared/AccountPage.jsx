// ===== ĐỔI MẬT KHẨU (dùng cho cả 4 vai trò) =====
import { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { PageHeader, Field } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useUI } from '../../context/UIContext';
import { ROLES } from '../../data/constants';

export default function AccountPage() {
  const { user, profile } = useAuth();
  const { actions } = useData();
  const { toast } = useUI();
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (form.current !== user.password) return setError('Mật khẩu hiện tại không đúng');
    if (form.next.length < 6) return setError('Mật khẩu mới phải có ít nhất 6 ký tự');
    if (form.next !== form.confirm) return setError('Xác nhận mật khẩu không khớp');
    actions.changePassword(user.id, form.next);
    setForm({ current: '', next: '', confirm: '' });
    setError('');
    toast.success('Đổi mật khẩu thành công');
  };

  return (
    <div>
      <PageHeader title="Tài khoản" subtitle="Thông tin đăng nhập và đổi mật khẩu" />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h3 className="font-semibold text-slate-900">Thông tin tài khoản</h3>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">Họ tên</dt><dd className="font-medium">{profile?.name || user.name}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Email</dt><dd className="font-medium">{user.email}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Vai trò</dt><dd className="font-medium">{ROLES[user.role].label}</dd></div>
            {profile?.phone && <div className="flex justify-between"><dt className="text-slate-500">Điện thoại</dt><dd className="font-medium">{profile.phone}</dd></div>}
          </dl>
        </div>
        <form onSubmit={submit} className="card space-y-4 p-6">
          <h3 className="flex items-center gap-2 font-semibold text-slate-900"><KeyRound className="h-4 w-4 text-blue-600" /> Đổi mật khẩu</h3>
          <Field label="Mật khẩu hiện tại" required>
            <input type="password" className="input" value={form.current} onChange={set('current')} autoComplete="current-password" />
          </Field>
          <Field label="Mật khẩu mới" required>
            <input type="password" className="input" value={form.next} onChange={set('next')} autoComplete="new-password" />
          </Field>
          <Field label="Nhập lại mật khẩu mới" required>
            <input type="password" className="input" value={form.confirm} onChange={set('confirm')} autoComplete="new-password" />
          </Field>
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <button type="submit" className="btn btn-primary">Cập nhật mật khẩu</button>
        </form>
      </div>
    </div>
  );
}
