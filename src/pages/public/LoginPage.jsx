// ===== TRANG ĐĂNG NHẬP =====
// Có form email/mật khẩu và 4 nút "Đăng nhập nhanh" theo vai trò để demo.
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, Presentation, GraduationCap, Users, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import Logo from '../../components/Logo';
import { useAuth } from '../../context/AuthContext';
import { useUI } from '../../context/UIContext';
import { ROLES } from '../../data/constants';
import { DEFAULT_PASSWORD } from '../../data/config';

// Tài khoản demo của 4 vai trò
const QUICK_LOGIN = [
  { role: 'admin', email: 'admin@xedu.vn', icon: ShieldCheck, desc: 'Đoàn Thanh Mai', tone: 'bg-blue-50 text-blue-700' },
  { role: 'teacher', email: 'gv.lan@xedu.vn', icon: Presentation, desc: 'Cô Nguyễn Thị Lan', tone: 'bg-violet-50 text-violet-700' },
  { role: 'student', email: 'hv.minhanh@xedu.vn', icon: GraduationCap, desc: 'Phạm Minh Anh', tone: 'bg-emerald-50 text-emerald-700' },
  { role: 'parent', email: 'ph.hoa@xedu.vn', icon: Users, desc: 'Nguyễn Thị Hoa (mẹ)', tone: 'bg-amber-50 text-amber-700' },
];

export default function LoginPage() {
  const { user, login } = useAuth();
  const { toast } = useUI();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');

  if (user) return <Navigate to={ROLES[user.role].home} replace />;

  const doLogin = (em, pw) => {
    const result = login(em, pw);
    if (result.error) {
      setError(result.error);
      return;
    }
    toast.success(`Xin chào ${result.user.name}!`);
    // Quay lại trang định vào trước đó nếu đúng vai trò, ngược lại về trang chủ của vai trò
    const from = location.state?.from;
    const home = ROLES[result.user.role].home;
    navigate(from && from.startsWith(home) ? from : home, { replace: true });
  };

  const onSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) return setError('Vui lòng nhập email và mật khẩu');
    doLogin(email, password);
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Cột trái: giới thiệu */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-blue-600 to-blue-800 p-12 text-white lg:flex lg:flex-col">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-lg font-extrabold text-blue-600">X</div>
          <span className="text-lg font-bold">X-EduManage</span>
        </div>
        <div className="my-auto max-w-md">
          <h1 className="text-4xl font-bold leading-tight">Hệ thống quản lý đào tạo Trung tâm Anh ngữ X</h1>
          <p className="mt-4 text-blue-100">Tuyển sinh, xếp lớp, thời khóa biểu, điểm danh, giao bài, chấm điểm và theo dõi tiến độ — trên một nền tảng duy nhất.</p>
          <div className="mt-10 grid grid-cols-2 gap-4">
            {[['20+', 'Học viên'], ['4', 'Lớp đang mở'], ['3', 'Giảng viên'], ['3', 'Gói học']].map(([n, l]) => (
              <div key={l} className="rounded-2xl bg-white/10 p-4 backdrop-blur">
                <p className="text-2xl font-bold">{n}</p>
                <p className="text-sm text-blue-100">{l}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-white/10" />
      </div>

      {/* Cột phải: form đăng nhập */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-8 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-blue-600">
            <ArrowLeft className="h-4 w-4" /> Về trang chủ
          </Link>
          <div className="lg:hidden"><Logo /></div>
          <h2 className="mt-4 text-2xl font-bold text-slate-900">Đăng nhập</h2>
          <p className="mt-1 text-sm text-slate-500">Sử dụng tài khoản được trung tâm cấp</p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <label className="block">
              <span className="label">Email</span>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ten@xedu.vn" autoComplete="username" />
            </label>
            <label className="block">
              <span className="label">Mật khẩu</span>
              <div className="relative">
                <input className="input pr-10" type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••" autoComplete="current-password" />
                <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" aria-label="Hiện mật khẩu">
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>
            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <button type="submit" className="btn btn-primary w-full py-2.5">Đăng nhập</button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs text-slate-400">
            <div className="h-px flex-1 bg-slate-200" /> ĐĂNG NHẬP NHANH (DEMO) <div className="h-px flex-1 bg-slate-200" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {QUICK_LOGIN.map(({ role, email: em, icon: Icon, desc, tone }) => (
              <button key={role} onClick={() => doLogin(em, DEFAULT_PASSWORD)} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left transition hover:border-blue-300 hover:shadow-sm">
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tone}`}><Icon className="h-5 w-5" /></div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-800">{ROLES[role].label}</p>
                  <p className="truncate text-xs text-slate-500">{desc}</p>
                </div>
              </button>
            ))}
          </div>
          <p className="mt-4 text-center text-xs text-slate-400">Mật khẩu mặc định của mọi tài khoản demo: <b>{DEFAULT_PASSWORD}</b></p>
        </div>
      </div>
    </div>
  );
}
