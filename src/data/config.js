// ===== CẤU HÌNH CHUNG CỦA BẢN DEMO =====
// Ngày "hôm nay" cố định để dữ liệu mẫu (tháng 12/2026) luôn hiển thị đúng ngữ cảnh,
// dù chạy demo vào ngày nào. Muốn dùng ngày thật thì đổi thành: new Date().toISOString().slice(0, 10)
export const DEMO_TODAY = '2026-12-04';

// Mật khẩu mặc định của mọi tài khoản demo
export const DEFAULT_PASSWORD = '123456';

// Khóa lưu dữ liệu trong localStorage (đổi phiên bản khi cấu trúc dữ liệu thay đổi)
export const STORAGE_KEY = 'xedu-db-v1';
export const AUTH_KEY = 'xedu-auth-v1';
