// ===== LỚP LƯU TRỮ (Persistence) =====
// Hiện tại: lưu toàn bộ dữ liệu vào localStorage của trình duyệt.
// Khi có backend: thay 3 hàm này bằng lời gọi Supabase/Firebase (xem README).
import { buildSeedData } from '../data';
import { STORAGE_KEY } from '../data/config';

export function loadDB() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Dữ liệu hỏng => dùng lại dữ liệu mẫu
  }
  return buildSeedData();
}

export function saveDB(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage (chế độ ẩn danh...)
  }
}

export function resetDB() {
  localStorage.removeItem(STORAGE_KEY);
  return buildSeedData();
}
