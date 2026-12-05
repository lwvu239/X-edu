// ===== DỊCH VỤ XÁC THỰC =====
// Các hàm "đọc" nhận db và trả kết quả; các hàm "ghi" nhận db và trả về db MỚI (không sửa trực tiếp).

export function authenticate(db, email, password) {
  const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user) return { error: 'Email không tồn tại trong hệ thống' };
  if (user.password !== password) return { error: 'Mật khẩu không đúng' };
  return { user };
}

export function changePassword(db, userId, newPassword) {
  return { ...db, users: db.users.map((u) => (u.id === userId ? { ...u, password: newPassword } : u)) };
}
