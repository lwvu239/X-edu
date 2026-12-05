// ===== ROUTE GUARD: CHẶN TRUY CẬP TRÁI PHÉP =====
// - Chưa đăng nhập  => chuyển về trang đăng nhập
// - Sai vai trò     => hiển thị trang "Không có quyền truy cập"
import { Navigate, useLocation, Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../data/constants';

export default function RequireRole({ role, children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user.role !== role) return <Forbidden home={ROLES[user.role].home} />;
  return children;
}

export function Forbidden({ home, message }) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50">
        <ShieldAlert className="h-8 w-8 text-red-500" />
      </div>
      <h1 className="mt-5 text-2xl font-bold text-slate-900">403 - Không có quyền truy cập</h1>
      <p className="mt-2 max-w-md text-slate-500">{message || 'Vai trò của bạn không được phép xem trang này.'}</p>
      {home && <Link to={home} className="btn btn-primary mt-6">Về trang của tôi</Link>}
    </div>
  );
}
