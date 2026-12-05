// ===== CONTEXT ĐĂNG NHẬP =====
// Lưu id người dùng đang đăng nhập; thông tin chi tiết lấy từ db.users
import { createContext, useContext, useMemo, useState } from 'react';
import { useData } from './DataContext';
import { authenticate } from '../services/authService';
import { AUTH_KEY } from '../data/config';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { db } = useData();
  const [userId, setUserId] = useState(() => localStorage.getItem(AUTH_KEY));

  const user = useMemo(() => db.users.find((u) => u.id === userId) || null, [db.users, userId]);

  // Hồ sơ gắn với tài khoản (giảng viên / học viên / phụ huynh)
  const profile = useMemo(() => {
    if (!user) return null;
    const table = { teacher: db.teachers, student: db.students, parent: db.parents }[user.role];
    return table ? table.find((x) => x.id === user.refId) : { name: user.name };
  }, [user, db]);

  const value = useMemo(
    () => ({
      user,
      profile,
      login: (email, password) => {
        const result = authenticate(db, email, password);
        if (result.user) {
          localStorage.setItem(AUTH_KEY, result.user.id);
          setUserId(result.user.id);
        }
        return result;
      },
      logout: () => {
        localStorage.removeItem(AUTH_KEY);
        setUserId(null);
      },
    }),
    [user, profile, db],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
