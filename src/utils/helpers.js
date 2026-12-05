// ===== HÀM TIỆN ÍCH CHUNG =====

// Sinh mã định danh ngẫu nhiên, ví dụ: genId('SB') => 'SB-lx3k9a-4f2'
export const genId = (prefix) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;

export const formatVND = (n) => `${Number(n || 0).toLocaleString('vi-VN')} đ`;

export const round1 = (n) => Math.round(n * 10) / 10;

export const average = (arr) => (arr.length ? round1(arr.reduce((a, b) => a + b, 0) / arr.length) : null);

// Bỏ dấu tiếng Việt để tìm kiếm không phân biệt dấu
export const normalize = (str = '') =>
  str.toString().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

export const matchSearch = (keyword, ...fields) => {
  if (!keyword) return true;
  const k = normalize(keyword.trim());
  return fields.some((f) => normalize(f).includes(k));
};

// Xuất file CSV (thêm BOM để Excel đọc đúng tiếng Việt)
export function downloadCSV(filename, rows) {
  const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = rows.map((r) => r.map(escape).join(',')).join('\r\n');
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
