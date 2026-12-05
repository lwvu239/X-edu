// ===== KHUNG GIAO DIỆN SAU ĐĂNG NHẬP: SIDEBAR + THANH TRÊN =====
import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Menu, LogOut, RotateCcw } from 'lucide-react';
import Logo from '../Logo';
import { Avatar } from '../ui';
import { NAVIGATION, ACCOUNT_ITEM } from './navigation';
import { ROLES } from '../../data/constants';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useUI } from '../../context/UIContext';
import { childrenOfParent } from '../../services/selectors';
import { fmtDate, today } from '../../utils/date';

export default function AppLayout() {
  const { user, profile, logout } = useAuth();
  const { db, actions } = useData();
  const { toast, confirm } = useUI();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  // Phụ huynh: chọn con đang xem (nếu có nhiều con)
  const children = user.role === 'parent' ? childrenOfParent(db, user.refId) : [];
  const [childId, setChildId] = useState(children[0]?.id || null);

  // Đóng menu mobile khi chuyển trang
  useEffect(() => setOpen(false), [location.pathname]);

  const base = ROLES[user.role].home;
  const items = NAVIGATION[user.role];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleReset = async () => {
    const ok = await confirm({
      title: 'Khôi phục dữ liệu mẫu',
      message: 'Mọi thay đổi (đăng ký, điểm danh, bài nộp, điểm...) sẽ bị xóa và trở về dữ liệu ban đầu. Tiếp tục?',
      confirmText: 'Khôi phục',
      danger: true,
    });
    if (ok) {
      actions.resetData();
      toast.success('Đã khôi phục dữ liệu mẫu');
    }
  };

  const linkCls = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
      isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Lớp phủ khi mở menu trên mobile */}
      {open && <div className="fixed inset-0 z-30 bg-slate-900/30 lg:hidden" onClick={() => setOpen(false)} />}

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center px-5">
          <Logo />
        </div>
        <div className="px-5 pb-3">
          <span className="inline-block rounded-lg bg-blue-600/10 px-2.5 py-1 text-xs font-semibold text-blue-700">{ROLES[user.role].label}</span>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={linkCls}>
              <Icon className="h-[18px] w-[18px]" /> {label}
            </NavLink>
          ))}
          <div className="my-3 border-t border-slate-100" />
          <NavLink to={`${base}/${ACCOUNT_ITEM.path}`} className={linkCls}>
            <ACCOUNT_ITEM.icon className="h-[18px] w-[18px]" /> {ACCOUNT_ITEM.label}
          </NavLink>
          <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600">
            <LogOut className="h-[18px] w-[18px]" /> Đăng xuất
          </button>
        </nav>
        <div className="border-t border-slate-100 p-3">
          <button onClick={handleReset} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-500 hover:bg-slate-100">
            <RotateCcw className="h-3.5 w-3.5" /> Khôi phục dữ liệu mẫu
          </button>
        </div>
      </aside>

      {/* NỘI DUNG CHÍNH */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <button className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(true)} aria-label="Mở menu">
            <Menu className="h-5 w-5" />
          </button>
          <p className="hidden text-sm text-slate-500 md:block">
            Hôm nay: <span className="font-medium text-slate-700">{fmtDate(today())}</span>
          </p>

          {/* Bộ chọn con (chỉ phụ huynh) */}
          {children.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="hidden text-sm text-slate-500 sm:inline">Đang xem:</span>
              <select className="input w-auto py-1.5" value={childId || ''} onChange={(e) => setChildId(e.target.value)}>
                {children.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          )}

          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">{profile?.name || user.name}</p>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>
            <Avatar name={profile?.name || user.name} />
          </div>
        </header>

        <main className="mx-auto max-w-7xl p-4 sm:p-6">
          {/* Truyền con đang chọn cho các trang phụ huynh qua Outlet context */}
          <Outlet context={{ childId }} />
        </main>
      </div>
    </div>
  );
}
