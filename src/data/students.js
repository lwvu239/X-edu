// ===== DỮ LIỆU MẪU: HỌC VIÊN (20) =====
// parentId = null: học viên đã trưởng thành, không liên kết phụ huynh
const s = (id, name, gender, dob, phone, email, parentId, status = 'Đang học', joinedAt = '2026-11-02') => ({
  id, name, gender, dob, phone, email, parentId, status, joinedAt, parentPhone: '',
});

export const students = [
  s('S01', 'Phạm Minh Anh', 'Nữ', '2010-05-12', '0961 111 201', 'hv.minhanh@xedu.vn', 'PH01'),
  s('S02', 'Nguyễn Gia Bảo', 'Nam', '2009-08-21', '0961 111 202', 'hv.giabao@xedu.vn', 'PH02'),
  s('S03', 'Trần Khánh Linh', 'Nữ', '2010-02-03', '0961 111 203', 'hv.khanhlinh@xedu.vn', 'PH03'),
  s('S04', 'Lê Hoàng Nam', 'Nam', '2008-11-30', '0961 111 204', 'hv.hoangnam@xedu.vn', 'PH04'),
  s('S05', 'Đỗ Thu Trang', 'Nữ', '2009-04-17', '0961 111 205', 'hv.thutrang@xedu.vn', 'PH05'),
  s('S06', 'Vũ Đức Huy', 'Nam', '2004-07-09', '0961 111 206', 'hv.duchuy@xedu.vn', null, 'Đang học', '2026-11-03'),
  s('S07', 'Hoàng Thị Mai', 'Nữ', '2008-01-25', '0961 111 207', 'hv.thimai@xedu.vn', 'PH06', 'Đang học', '2026-11-03'),
  s('S08', 'Bùi Quang Minh', 'Nam', '2003-09-14', '0961 111 208', 'hv.quangminh@xedu.vn', null, 'Đang học', '2026-11-03'),
  s('S09', 'Đặng Ngọc Hân', 'Nữ', '2008-06-02', '0961 111 209', 'hv.ngochan@xedu.vn', 'PH07', 'Đang học', '2026-11-03'),
  s('S10', 'Ngô Thanh Tùng', 'Nam', '2002-12-19', '0961 111 210', 'hv.thanhtung@xedu.vn', null, 'Đang học', '2026-11-03'),
  s('S11', 'Phạm Minh Khôi', 'Nam', '2012-10-08', '0961 111 211', 'hv.minhkhoi@xedu.vn', 'PH01', 'Đang học', '2026-11-10'),
  s('S12', 'Lý Bảo Ngọc', 'Nữ', '2011-03-27', '0961 111 212', 'hv.baongoc@xedu.vn', 'PH08', 'Đang học', '2026-11-10'),
  s('S13', 'Nguyễn Gia Huy', 'Nam', '2012-07-15', '0961 111 213', 'hv.giahuy@xedu.vn', 'PH02', 'Đang học', '2026-11-10'),
  s('S14', 'Mai Phương Thảo', 'Nữ', '2001-05-05', '0961 111 214', 'hv.phuongthao@xedu.vn', null, 'Đang học', '2026-11-10'),
  s('S15', 'Phan Đức Anh', 'Nam', '2011-09-11', '0961 111 215', 'hv.ducanh@xedu.vn', 'PH09', 'Đang học', '2026-11-07'),
  s('S16', 'Võ Thị Hồng Nhung', 'Nữ', '2010-12-24', '0961 111 216', 'hv.hongnhung@xedu.vn', 'PH10', 'Đang học', '2026-11-07'),
  s('S17', 'Nguyễn Hoàng Long', 'Nam', '2011-02-14', '0961 111 217', 'hv.hoanglong@xedu.vn', 'PH11', 'Đang học', '2026-11-07'),
  s('S18', 'Trần Bảo Châu', 'Nữ', '2010-08-08', '0961 111 218', 'hv.baochau@xedu.vn', 'PH03', 'Đang học', '2026-11-07'),
  s('S19', 'Lê Minh Quân', 'Nam', '2009-10-20', '0961 111 219', 'hv.minhquan@xedu.vn', 'PH12', 'Bảo lưu', '2026-09-07'),
  s('S20', 'Lê Khánh Vy', 'Nữ', '2010-01-29', '0961 111 220', 'hv.khanhvy@xedu.vn', 'PH04', 'Hoàn thành', '2026-06-01'),
];
