# Đối chiếu tài liệu "Sơ đồ" với code X-EduManage (lấy code làm chuẩn)

- **Tài liệu:** Google Doc "Sơ đồ", gồm ERD, sơ đồ ER, DFD mức 0–3 và phần "Giải thích sơ qua"
- **Code đối chiếu:** nhánh `main`, commit `dcddf43`
- **Ngày kiểm tra lại:** 06/12/2026

**Nguyên tắc:** code là chuẩn. Tài liệu chỗ nào khác code thì sửa tài liệu cho đúng code.

| Nhãn | Nghĩa | Cần làm |
|---|---|---|
| **KHỚP** | Tài liệu mô tả đúng như code | Giữ nguyên |
| **LỆCH** | Tài liệu mô tả khác code: thừa, thiếu hoặc khác cách lưu | Sửa tài liệu theo code |
| **SAI** | Sai về phương pháp hoặc lý thuyết (ERD, DFD), không phụ thuộc vào code | Sửa tài liệu theo đúng quy tắc |

---

## 1. Tóm tắt

| Phần | KHỚP | LỆCH | SAI | Vấn đề lớn nhất |
|---|---|---|---|---|
| Giải thích sơ qua | 4 ý | 2 ví dụ | 2 ý | Quy tắc chuyển ER sang bảng sai; ví dụ dùng `DonDangKy.MaPhuHuynh`, cột mà code không có |
| Sơ đồ ER | 10/11 thực thể, 11/18 quan hệ | 1 thực thể, 7 quan hệ; thiếu thực thể Tài khoản | Thuộc tính đa trị không tách bảng | Thực thể **Giáo vụ** không tồn tại trong code |
| ERD (14 bảng) | Mọi bảng đều đúng phần khung (PK/FK chính) | Bảng nào cũng thiếu hoặc thừa cột so với code | Bản số "bắt buộc ≥ 1" đặt sai ở nhiều đường | Thiếu bảng tài khoản và bảng câu hỏi trắc nghiệm; LichHoc thiếu giờ bắt đầu/kết thúc; BaiNop thiếu ngày nộp |
| DFD mức 0–3 | Phần lớn tiến trình và luồng nghiệp vụ | Tác nhân Giáo vụ, Ban giám đốc; thiếu tác nhân Khách; thiếu 3 chức năng | Chia mức sai; luồng nối thẳng kho ↔ tác nhân | Mức 0 và mức 1 không cân bằng |

**Vai trò trong code** ([constants.js:3-8](../src/data/constants.js#L3-L8)): `admin` = **Quản lý đào tạo**, `teacher` = **Giáo viên**, `student` = **Học viên**, `parent` = **Phụ huynh**. Ngoài ra còn **Khách**: người chưa có tài khoản, đăng ký từ trang chủ. Code **không có** Giáo vụ và Ban giám đốc.

---

## 2. Phần "Giải thích sơ qua"

| # | Nội dung trong tài liệu | Đánh giá | Lý do / cách sửa |
|---|---|---|---|
| 1 | PK là khóa chính, như mã CCCD, không trùng lặp | **KHỚP** | Code: mỗi bản ghi có `id` duy nhất (`S01`, `PH01`, `C1`…) |
| 2 | FK là khóa chính của bảng khác nằm trong bảng này để liên kết | **KHỚP** | Code: `packageId`, `teacherId`, `classId`, `studentId`, `parentId`… |
| 3 | Ký hiệu: `\|\|` = 1, `\|<` = 1..N, `\|o` = 0..1 | **SAI** (thiếu) | Thiếu **`o<` (0 hoặc nhiều)**. Đây là ký hiệu đúng cho đa số quan hệ trong hệ thống (xem mục 4.3) |
| 4 | Ví dụ cách nối: "Mã phụ huynh có trong cả bảng phụ huynh và đơn đăng ký" | **LỆCH** | Code **không lưu mã phụ huynh trong đơn đăng ký**, chỉ lưu `parentPhone` ([RegistrationForm.jsx:18](../src/components/RegistrationForm.jsx#L18)). Nên đổi ví dụ thành: *"Mã phụ huynh có trong bảng Phụ huynh và bảng Học viên"*. Code có `students[].parentId` ([students.js:3-5](../src/data/students.js#L3-L5)) |
| 5 | Ví dụ mục đích: "mã phụ huynh = PH1 → biết tên, SĐT, **mật khẩu, tên đăng nhập**" | **LỆCH** | (a) Mã trong code có dạng `PH01`. (b) Mật khẩu và thông tin đăng nhập **không nằm trong bảng phụ huynh** mà nằm trong bảng tài khoản `users`, và đăng nhập bằng **email** ([index.js:69-77](../src/data/index.js#L69-L77)). Nên sửa thành: *"…biết tên, số điện thoại, email, quan hệ (Bố/Mẹ)"* |
| 6 | Mục đích liên kết là tránh dữ liệu thừa, tra cứu chính xác | **KHỚP** | Đúng về lý thuyết |
| 7 | "Thực thể và quan hệ **có thuộc tính** thì là 1 bảng" | **SAI** | Quy tắc đúng: *mọi thực thể* thành bảng; quan hệ *N:N* luôn thành bảng trung gian dù có thuộc tính hay không; quan hệ *1:N* chỉ thêm FK ở bên N. Chính sơ đồ ER cũng mâu thuẫn với câu này: XẾP LỚP không có thuộc tính nhưng vẫn thành bảng `XepLop` |
| 8 | "1 gói học có thể đăng ký nhiều đơn…, mỗi đơn chỉ đăng ký 1 gói" | **KHỚP** (sửa câu chữ) | Code: mỗi đơn có đúng 1 `packageId`. Nên viết lại: *"1 gói học có thể có nhiều đơn đăng ký"* |
| 9 | *(không có)* | **LỆCH** (thiếu) | Chưa có phần giải thích nào cho **DFD**. Nên bổ sung: ký hiệu, ý nghĩa từng mức, quy tắc mọi luồng phải đi qua tiến trình |

---

## 3. Sơ đồ ER

### 3.1 Thực thể (tài liệu ghi 11 thực thể)

| Thực thể trong ER | Trong code | Đánh giá |
|---|---|---|
| GÓI HỌC | `packages` | **KHỚP** |
| ĐƠN ĐĂNG KÝ | `registrations` | **KHỚP** |
| GIÁO VỤ | *không có*. Chỉ có 1 tài khoản `admin` "Quản lý đào tạo", không có bảng hồ sơ ([index.js:71](../src/data/index.js#L71)) | **LỆCH**: bỏ thực thể này. Tác nhân là "Quản lý đào tạo" |
| PHỤ HUYNH | `parents` | **KHỚP** |
| GIÁO VIÊN | `teachers` (code gọi là **Giáo viên**) | **KHỚP** (tên gọi đã thống nhất là "Giáo viên") |
| LỚP HỌC | `classes` | **KHỚP** |
| HỌC VIÊN | `students` | **KHỚP** |
| LỊCH HỌC | `sessions` | **KHỚP** |
| HỌC LIỆU | `materials` | **KHỚP** |
| BÀI TẬP / TEST | `assignments` | **KHỚP** |
| PHẢN HỒI | `feedbacks` | **KHỚP** |
| *(không có)* | `users`: tài khoản chung cho mọi vai trò (email, mật khẩu, vai trò, `refId`) | **LỆCH** (thiếu): thêm thực thể **TÀI KHOẢN** |

### 3.2 Mối quan hệ (tài liệu ghi 18 quan hệ)

| # | Quan hệ trong ER | Trong code | Đánh giá |
|---|---|---|---|
| 1 | GÓI HỌC 1–N ĐƠN ĐĂNG KÝ (Đăng ký) | `registrations[].packageId` | **KHỚP** |
| 2 | HỌC VIÊN 1–N ĐƠN ĐĂNG KÝ (Gửi đơn) | `registrations[].studentId`, có thể `null` khi Khách đăng ký | **KHỚP** |
| 3 | PHỤ HUYNH 1–N ĐƠN ĐĂNG KÝ (Đăng ký hộ) | Không có FK. Chỉ lưu `parentPhone` và `source: 'Phụ huynh'` ([ParentRegisterPage.jsx:47-55](../src/pages/parent/ParentRegisterPage.jsx#L47-L55)) | **LỆCH**: bỏ quan hệ. Đăng ký hộ thể hiện bằng thuộc tính `SDTPhuHuynh` và `NguonDangKy` |
| 4 | GIÁO VỤ 1–N ĐƠN ĐĂNG KÝ (Xử lý) | Không lưu ai duyệt đơn | **LỆCH**: bỏ |
| 5 | GÓI HỌC 1–N LỚP HỌC (Mở lớp) | `classes[].packageId` | **KHỚP** |
| 6 | GIÁO VIÊN 1–N LỚP HỌC (Giảng dạy) | `classes[].teacherId` | **KHỚP** |
| 7 | GIÁO VỤ 1–N LỚP HỌC (Quản lý) | Không có | **LỆCH**: bỏ |
| 8 | LỚP HỌC N–N HỌC VIÊN (Xếp lớp) | `classes[].studentIds` | **KHỚP** |
| 9 | LỚP HỌC 1–N LỊCH HỌC (Có lịch) | `sessions[].classId` | **KHỚP** |
| 10 | LỚP HỌC 1–N HỌC LIỆU (Chứa) | `materials[].classId` | **KHỚP** |
| 11 | LỊCH HỌC 1–N HỌC LIỆU (Gắn buổi) | Học liệu **không gắn với buổi học** ([learning.js:4](../src/data/learning.js#L4), [LearningTab.jsx:30](../src/components/classDetail/LearningTab.jsx#L30)) | **LỆCH**: bỏ |
| 12 | LỚP HỌC 1–N BÀI TẬP/TEST (Giao bài) | `assignments[].classId` | **KHỚP** |
| 13 | LỊCH HỌC N–N HỌC VIÊN (Điểm danh) | `attendance[].sessionId` + `records[].studentId` | **KHỚP** |
| 14 | BÀI TẬP N–N HỌC VIÊN (Nộp bài) | `submissions[].assignmentId` + `studentId` | **KHỚP** |
| 15 | PHỤ HUYNH 1–N HỌC VIÊN (Theo dõi) | `students[].parentId` | **KHỚP** |
| 16 | HỌC VIÊN 1–N PHẢN HỒI (Góp ý) | `feedbacks[].studentId` là **học viên liên quan**: chính học viên gửi, hoặc con mà phụ huynh nói đến | **KHỚP** về FK, nhưng nghĩa là "liên quan đến", không phải "người gửi" |
| 17 | PHỤ HUYNH 1–N PHẢN HỒI (Phản ánh) | Người gửi được lưu bằng **tài khoản** (`userId`), không có FK tới phụ huynh ([feedbackService.js:5-8](../src/services/feedbackService.js#L5-L8)) | **LỆCH**: thay bằng TÀI KHOẢN 1–N PHẢN HỒI (Gửi) |
| 18 | GIÁO VỤ 1–N PHẢN HỒI (Tiếp nhận) | Không lưu người xử lý | **LỆCH**: bỏ |
| — | *(không có)* GIÁO VIÊN gửi PHẢN HỒI | Giáo viên có trang gửi phản hồi ([constants.js:29](../src/data/constants.js#L29), [App.jsx:64](../src/App.jsx#L64)) | **LỆCH** (thiếu): quan hệ "TÀI KHOẢN 1–N PHẢN HỒI" ở dòng 17 đã bao gồm trường hợp này |
| — | *(không có)* LỚP HỌC 1–N ĐƠN ĐĂNG KÝ (Xếp vào lớp) | `registrations[].classId` được ghi khi xếp lớp ([trainingService.js:63](../src/services/trainingService.js#L63)) | **LỆCH** (thiếu): thêm |

### 3.3 Thuộc tính đa trị: SAI

Hình ER đánh dấu **LichKhaiGiang** và **TepBaiLam** là thuộc tính đa trị (hình ô van kép). Code cũng lưu dạng danh sách:

- `packages[].startDates: ['2026-12-14', '2027-01-11']` ([packages.js:9](../src/data/packages.js#L9))
- `submissions[].files: [{ name, type }]` ([learning.js:52](../src/data/learning.js#L52))

Phần ER như vậy là **KHỚP** với code. Nhưng khi chuyển sang ERD, cả hai lại thành **một cột đơn** (`LichKhaiGiang date`, `TepBaiLam varchar`). Đây là lỗi **SAI**: thuộc tính đa trị phải tách thành bảng riêng thì mới đạt 1NF. Xem mục 5.

### 3.4 Khung "Quy trình xây dựng ER" trên hình

| Bước | Đánh giá |
|---|---|
| 1. Phân tích yêu cầu | **KHỚP** |
| 2. "11 thực thể" (có Giáo vụ) | **LỆCH**: bỏ Giáo vụ, thêm Tài khoản |
| 3. Đa trị LichKhaiGiang, TepBaiLam; suy diễn SiSo | **KHỚP** với code (`SiSo = studentIds.length`, [selectors.js:91](../src/services/selectors.js#L91)) |
| 5. "18 quan hệ (15 quan hệ 1:N + 3 quan hệ N:N)" | **LỆCH**: sửa theo bảng 3.2 |
| 6. Quy tắc 1:N → FK, N:N → bảng trung gian | **KHỚP** (đúng lý thuyết) |
| 7. "Đối chiếu 100%… 14 bảng, 21 mũi tên khóa ngoại" | **LỆCH**: số đếm đúng với chính sơ đồ, nhưng không còn "100%" so với code. Sửa lại sau khi cập nhật ERD |

---

## 4. ERD (14 bảng)

### 4.1 Quy ước chung

| Nội dung | Đánh giá | Ghi chú |
|---|---|---|
| Mọi khóa có kiểu `int` | **LỆCH** | Code dùng mã chuỗi: `P1`, `C1`, `T1`, `S01`, `PH01`, `R01`, `A01`, `SB01`… Nên đổi thành `varchar` |
| `TenDangNhap`, `MatKhau` đặt trong từng bảng GiaoVu, GiaoVien, HocVien, PhuHuynh | **LỆCH** | Code dùng **1 bảng tài khoản chung** `users(id, email, password, role, name, refId)` và đăng nhập bằng **email** ([index.js:69-77](../src/data/index.js#L69-L77), [authService.js:4-9](../src/services/authService.js#L4-L9)). Nên thêm bảng `TaiKhoan` và bỏ 2 cột này khỏi các bảng hồ sơ |

### 4.2 Từng bảng

| Bảng | Cột KHỚP | Cột LỆCH (thừa hoặc khác) | Cột THIẾU (code có) |
|---|---|---|---|
| **GoiHoc** | MaGoiHoc, TenGoiHoc, SoBuoi, HocPhi | `LoTrinh` → code tách 2 cột `TrinhDo` (level) và `MoTa` (description). `LichKhaiGiang date` → nhiều ngày, phải tách bảng | — ([packages.js:3-10](../src/data/packages.js#L3-L10)) |
| **DonDangKy** | MaDonDangKy, MaGoiHoc, MaHocVien (null được), SDTPhuHuynh, CaHocDuKien, TrangThaiXuLy | `MaPhuHuynh`, `MaGiaoVu`: code không có. `ThongTinHocVien` gộp nhiều thông tin vào một cột, code tách riêng | HoTen, NgaySinh, SDT, Email, GhiChu, **NguonDangKy** (Website / Học viên / Phụ huynh), **MaLopHoc** (lớp được xếp), NgayDangKy. TrangThaiXuLy có thêm giá trị **"Đã hủy"** ([requests.js:5](../src/data/requests.js#L5), [constants.js:19](../src/data/constants.js#L19)) |
| **GiaoVu** | — | **Cả bảng**: code không có | — |
| **GiaoVien** | MaGiaoVien, HoTen | TenDangNhap, MatKhau (chuyển sang TaiKhoan) | Email, SDT, ChuyenMon ([teachers.js:3-5](../src/data/teachers.js#L3-L5)) |
| **PhuHuynh** | MaPhuHuynh, HoTen, SDT | TenDangNhap, MatKhau | Email, QuanHe (Bố/Mẹ) ([parents.js:4](../src/data/parents.js#L4)) |
| **HocVien** | MaHocVien, MaPhuHuynh (null được), HoTen, SDT | TenDangNhap, MatKhau | NgaySinh, GioiTinh, Email, **TrangThai** (Đang học / Chờ xếp lớp / Bảo lưu / Hoàn thành), NgayNhapHoc, SDTPhuHuynh ([students.js:3-5](../src/data/students.js#L3-L5), [constants.js:21](../src/data/constants.js#L21)) |
| **LopHoc** | MaLopHoc, MaGoiHoc, MaGiaoVien, TenLop | `MaGiaoVu`: code không có | MaLop (mã hiển thị, ví dụ IF-01), PhongHoc, LinkOnline, SiSoToiDa, NgayBatDau ([classes.js:5-10](../src/data/classes.js#L5-L10)) |
| **XepLop** | MaLopHoc, MaHocVien | `MaXepLop`: code không có khóa riêng, chỉ dùng cặp (lớp, học viên). Có thể giữ cột này | — |
| **LichHoc** | MaLichHoc, MaLopHoc, NgayHoc, PhongHoc, LinkOnline, LaLichHocBu (code: `type` = Thường / Học bù) | `CaHoc varchar` → code lưu **GioBatDau, GioKetThuc**, cần cho kiểm tra trùng lịch ([scheduleService.js:30](../src/services/scheduleService.js#L30)) | GhiChu ([index.js:33-34](../src/data/index.js#L33-L34)) |
| **DiemDanh** | MaLichHoc, MaHocVien, TrangThai (4 giá trị), GhiChu | — | Thời điểm lưu (`savedAt`) ([learningService.js:60-67](../src/services/learningService.js#L60-L67)) |
| **HocLieu** | MaHocLieu, MaLopHoc, TenTaiLieu, LoaiTaiLieu (Slide/PDF/Link), DuongDanTep | `MaLichHoc`: code không có | NgayDang ([learning.js:4](../src/data/learning.js#L4)) |
| **BaiTapTest** | MaBaiTap, MaLopHoc, DeBai (≈ mô tả), LoaiBai (Bài tập / Bài test), ThoiGianLamBai, HanNop | — | TieuDe, NgayGiao, **danh sách câu hỏi trắc nghiệm và đáp án đúng** ([learning.js:38-46](../src/data/learning.js#L38-L46), [AssignmentFormModal.jsx:9](../src/components/classDetail/AssignmentFormModal.jsx#L9)) |
| **BaiNop** | MaBaiNop, MaBaiTap, MaHocVien, NhanXet, DaCongBo | `TepBaiLam`: một bài có nhiều tệp, phải tách bảng. `TrangThaiNop`: code **không lưu** mà tính ra từ ngày nộp và hạn nộp ([selectors.js:55-63](../src/services/selectors.js#L55-L63)). `DiemTracNghiem` / `DiemTuLuan` → code có `DiemTuDong` (máy chấm) và `Diem` (điểm chính thức), không tách TN/TL | **NgayNop**, LoiNhan, BaiLamTracNghiem (đáp án đã chọn), NgayCham ([learning.js:50-55](../src/data/learning.js#L50-L55)) |
| **PhanHoi** | MaPhanHoi, MaHocVien (học viên liên quan), LoaiPhanHoi, NoiDung, TrangThaiXuLy (Mới / Đang xử lý / Đã xử lý) | `MaGiaoVu`, `MaPhuHuynh`: code lưu người gửi bằng tài khoản | **MaTaiKhoanGui**, TieuDe, **NoiDungTraLoi**, NgayGui ([requests.js:12](../src/data/requests.js#L12)) |
| *(không có)* **TaiKhoan** | — | — | **Thiếu cả bảng**: MaTaiKhoan, Email, MatKhau, VaiTro, HoTen, MaHoSo |

### 4.3 Bản số trên đường liên kết

Đã phóng to để kiểm tra từng ký hiệu.

**KHỚP:** các đầu "0 hoặc 1" (`o|`) sau đây đúng với code:

- HocVien –o| DonDangKy: Khách đăng ký thì chưa có học viên.
- PhuHuynh –o| HocVien: học viên trên 18 tuổi có `parentId: null`.
- HocVien –o| PhanHoi: giáo viên gửi phản hồi thì không có học viên.
- LichHoc –o| HocLieu.

**SAI:** đầu `|<` (bắt buộc ≥ 1) đặt ở những chỗ mà code cho phép bằng 0. Cần đổi thành `o<`:

| Liên kết | Code cho phép bằng 0 |
|---|---|
| GoiHoc → DonDangKy, GoiHoc → LopHoc | Gói mới tạo chưa có đơn, chưa có lớp |
| GiaoVien → LopHoc | Có trạng thái "Bạn chưa được phân công lớp nào" ([TeacherClassesPage.jsx:17](../src/pages/teacher/TeacherClassesPage.jsx#L17)) |
| LopHoc → XepLop / LichHoc / HocLieu / BaiTapTest | Lớp mới tạo có `studentIds: []`, `pattern: []` ([trainingService.js:70](../src/services/trainingService.js#L70)) |
| HocVien → XepLop / DiemDanh / BaiNop / DonDangKy | Học viên "Chờ xếp lớp" chưa có dữ liệu học tập |
| BaiTapTest → BaiNop | Bài vừa giao chưa có ai nộp |
| PhuHuynh → HocVien | Phụ huynh có thể chưa liên kết con ("Tài khoản chưa liên kết học viên", [ParentSchedulePage.jsx:13](../src/pages/parent/ParentSchedulePage.jsx#L13)) |

---

## 5. ERD đề xuất sau khi sửa theo code

Gồm 17 bảng: bỏ GiaoVu; thêm TaiKhoan, LichKhaiGiang, TepBaiLam, CauHoi.

| # | Bảng | Cột (PK in **đậm**; FK ghi rõ) |
|---|---|---|
| 1 | TaiKhoan | **MaTaiKhoan**, Email, MatKhau, VaiTro (admin / teacher / student / parent), HoTen, MaHoSo (trỏ tới GiaoVien / HocVien / PhuHuynh; `null` với Quản lý) |
| 2 | GoiHoc | **MaGoiHoc**, TenGoiHoc, TrinhDo, SoBuoi, HocPhi, MoTa |
| 3 | LichKhaiGiang | **MaGoiHoc** (FK), **NgayKhaiGiang** |
| 4 | DonDangKy | **MaDonDangKy**, MaGoiHoc (FK), MaHocVien (FK, null), MaLopHoc (FK, null), HoTen, NgaySinh, SDT, Email, SDTPhuHuynh, CaHocDuKien, GhiChu, NguonDangKy, TrangThaiXuLy, NgayDangKy |
| 5 | GiaoVien | **MaGiaoVien**, HoTen, Email, SDT, ChuyenMon |
| 6 | PhuHuynh | **MaPhuHuynh**, HoTen, SDT, Email, QuanHe |
| 7 | HocVien | **MaHocVien**, MaPhuHuynh (FK, null), HoTen, GioiTinh, NgaySinh, SDT, Email, SDTPhuHuynh, TrangThai, NgayNhapHoc |
| 8 | LopHoc | **MaLopHoc**, MaLop, TenLop, MaGoiHoc (FK), MaGiaoVien (FK), PhongHoc, LinkOnline, SiSoToiDa, NgayBatDau |
| 9 | XepLop | **MaLopHoc** (FK), **MaHocVien** (FK) |
| 10 | LichHoc | **MaLichHoc**, MaLopHoc (FK), NgayHoc, GioBatDau, GioKetThuc, PhongHoc, LinkOnline, LoaiCa (Thường / Học bù), GhiChu |
| 11 | DiemDanh | **MaLichHoc** (FK), **MaHocVien** (FK), TrangThai, GhiChu, ThoiGianLuu |
| 12 | HocLieu | **MaHocLieu**, MaLopHoc (FK), TenTaiLieu, LoaiTaiLieu, DuongDanTep, NgayDang |
| 13 | BaiTapTest | **MaBaiTap**, MaLopHoc (FK), LoaiBai, TieuDe, MoTa, HanNop, ThoiGianLamBai, NgayGiao |
| 14 | CauHoi | **MaCauHoi**, MaBaiTap (FK), ThuTu, NoiDung, PhuongAnA, PhuongAnB, PhuongAnC, PhuongAnD, DapAnDung |
| 15 | BaiNop | **MaBaiNop**, MaBaiTap (FK), MaHocVien (FK), NgayNop, LoiNhan, BaiLamTracNghiem, DiemTuDong, Diem, NhanXet, DaCongBo, NgayCham |
| 16 | TepBaiLam | **MaTep**, MaBaiNop (FK), TenTep, LoaiTep |
| 17 | PhanHoi | **MaPhanHoi**, MaTaiKhoanGui (FK), MaHocVien (FK, null), LoaiPhanHoi, TieuDe, NoiDung, TrangThaiXuLy, NoiDungTraLoi, NgayGui |

> Nếu nhóm muốn giữ đúng con số "14 bảng": có thể bỏ 3 bảng LichKhaiGiang, TepBaiLam, CauHoi và **bỏ đánh dấu đa trị trong ER**. Nhưng khi đó phải ghi chú rằng 3 dữ liệu này được lưu dạng danh sách (JSON) trong một cột. Cách này lệch chuẩn 1NF và dễ bị hội đồng hỏi.

---

## 6. DFD

### 6.1 Lỗi phương pháp: SAI

**(a) Chia mức không đúng nghĩa phân rã.**

| Hình | Thực chất là |
|---|---|
| "Mức 1" (1.1–1.5) | Phân hệ **Quản lý** |
| "Mức 2" (2.1–2.4) | Phân hệ **Giáo viên** |
| "Mức 3" (3.1–3.4) | Phân hệ **Học viên / Phụ huynh** |

Mức N+1 phải là phần chi tiết của *một tiến trình* ở mức N. Hiện tại mức 1 chỉ có luồng của Quản lý, nên **không cân bằng** với mức 0, vốn có đủ 5 tác nhân.

Cách sửa: gộp các tiến trình thành một DFD mức 1 (xem gợi ý ở mục 6.6). Hoặc giữ ba hình nhưng đổi tên thành "DFD mức 1 – phân hệ Quản lý / Giáo viên / Học viên & Phụ huynh".

**(b) Luồng dữ liệu nối thẳng giữa kho dữ liệu và tác nhân ngoài** (không đi qua tiến trình nào):

| Hình | Luồng vi phạm |
|---|---|
| Mức 1 | D6 LopHoc → Giáo viên ("Phân công lớp"); D10 LichHoc → Giáo viên ("Lịch giảng dạy") |
| Mức 2 | D11 → Học viên ("Học liệu / link"); D12 → Học viên ("Đề BT / Test"); Học viên → D14 ("Nộp bài làm"); D13 → Phụ huynh ("KQ điểm danh"); D14 → Phụ huynh, D14 → Học viên ("Điểm & nhận xét đã công bố") |
| Mức 3 | D2 → Quản lý ("Đơn đăng ký mới"); D8 → Quản lý ("Phản hồi HV & PH") |

Cách sửa: xóa các luồng trên. Phần lớn đã được thể hiện qua tiến trình 2.1, 3.3, 3.4, 1.2, 1.4.

### 6.2 DFD mức 0

| Thành phần / luồng | Đánh giá | Ghi chú theo code |
|---|---|---|
| Tiến trình 0 "Phân quyền: Quản lý/Giáo vụ, Giáo viên, Học viên, Phụ huynh" | **LỆCH** | Sửa thành "Quản lý đào tạo, Giáo viên, Học viên, Phụ huynh" |
| Tác nhân **Quản lý / Giáo vụ** | **LỆCH** | Đổi tên thành **Quản lý đào tạo** |
| Tác nhân **Ban giám đốc** nhận "File báo cáo đào tạo định kỳ" | **LỆCH** | Code không có Ban giám đốc. Quản lý tự bấm **Xuất báo cáo** ra CSV khi cần ([AdminDashboard.jsx:26-36](../src/pages/admin/AdminDashboard.jsx#L26-L36)). Sửa: bỏ Ban giám đốc, luồng "File báo cáo CSV" đi về Quản lý đào tạo |
| *(không có)* Tác nhân **Khách** | **LỆCH** (thiếu) | Người chưa có tài khoản xem gói học và gửi form đăng ký ở trang chủ ([HomePage.jsx:112](../src/pages/public/HomePage.jsx#L112)) |
| Quản lý → HT: TK, gói học, duyệt đơn, tạo lớp, xếp lớp, TKB, lịch bù, xử lý hỗ trợ | **KHỚP** | Thêm: "cập nhật trạng thái học viên", "yêu cầu xuất báo cáo" |
| HT → Quản lý: đơn mới, cảnh báo trùng lịch, phản hồi HV/PH, Dashboard | **KHỚP** một phần | Phản hồi đến từ cả **Giáo viên** → "phản hồi HV/PH/GV". Thêm "file báo cáo CSV" |
| GV → HT: TK, học liệu/link online, đề BT/Test, điểm danh, điểm tự luận, nhận xét & công bố | **KHỚP** một phần | "điểm tự luận" → "điểm" (code chỉ có 1 cột điểm). Thêm "phản hồi / đề xuất đổi lịch, phòng" |
| HT → GV: lịch giảng dạy, DS lớp & sĩ số, bài nộp & điểm TN tự chấm | **KHỚP** | Thêm "thống kê lớp dạy (CSV)", "kết quả xử lý phản hồi" |
| HV → HT: form đăng ký, TK, tệp bài làm, bài test online, góp ý/hỗ trợ | **KHỚP** | — |
| HT → HV: gói học, lịch học, phòng/link, học liệu, đề bài, điểm danh, điểm & nhận xét đã công bố | **KHỚP** | Thêm "trạng thái đơn đăng ký", "kết quả xử lý góp ý" |
| PH → HT: form đăng ký hộ (kèm SĐT), TK, phản hồi (nghỉ phép, chuyển ca, góp ý) | **KHỚP** | Đúng [constants.js:28](../src/data/constants.js#L28) |
| HT → PH: lịch học & chuyên cần của con, tiến độ nộp bài, điểm, nhận xét đã công bố, kết quả phản hồi | **KHỚP** | Thêm "lịch sử đăng ký" |

### 6.3 DFD "mức 1" (phân hệ Quản lý)

| Tiến trình / luồng | Đánh giá | Ghi chú theo code |
|---|---|---|
| 1.1 Đăng nhập & xác thực, đọc D3 GiaoVu | **LỆCH** | Xác thực bằng bảng tài khoản `users` ([authService.js:4-9](../src/services/authService.js#L4-L9)) |
| 1.1 "cấp lại TK" | **LỆCH** | Code không có chức năng cấp lại tài khoản. Chỉ có **người dùng tự đổi mật khẩu** ([AccountPage.jsx](../src/pages/shared/AccountPage.jsx)). Sửa thành "Đổi mật khẩu" |
| 1.2 Quản lý gói học, thêm/sửa gói (D1) | **KHỚP** | Code còn có xóa gói |
| 1.2 Duyệt đơn: Mới → Xác nhận → Xếp lớp (D2) | **KHỚP** một phần | Thiếu nhánh **"→ Đã hủy"** ([PackagesPage.jsx:156-161](../src/pages/admin/PackagesPage.jsx#L156-L161)) |
| 1.2 Xếp lớp từ đơn | **LỆCH** (thiếu luồng) | Khi xếp lớp, code **tự tạo hồ sơ học viên và tài khoản**, rồi **tự liên kết phụ huynh theo SĐT** ([trainingService.js:31-65](../src/services/trainingService.js#L31-L65)). Cần thêm luồng ghi vào D9 HocVien, kho TaiKhoan, D4 PhuHuynh, D7 XepLop |
| 1.3 Quản lý lớp, gán GV, phòng/link, học bù (D5, D6, D7, D10) | **KHỚP** | — |
| 1.3 Cảnh báo trùng lịch | **KHỚP** | Trùng giáo viên / trùng phòng ([scheduleService.js:15-43](../src/services/scheduleService.js#L15-L43)) |
| 1.3 "Hồ sơ học viên" chỉ đọc từ D9 | **LỆCH** | Quản lý còn **sửa trạng thái học viên** (Bảo lưu, Hoàn thành…) ([ClassesPage.jsx:220-223](../src/pages/admin/ClassesPage.jsx#L220-L223)). Luồng phải hai chiều |
| 1.4 Tiếp nhận & xử lý phản hồi (D8) | **KHỚP** | Tác nhân gửi phải thêm **Giáo viên** |
| 1.5 Dashboard: sĩ số, chuyên cần, tiến độ chấm (D6, D7, D13, D14) | **KHỚP** một phần | Dashboard còn đọc D2 (đăng ký mới), D8 (phản hồi chưa xử lý), D10 (ca học hôm nay), D9 (học viên) ([AdminDashboard.jsx:16-23](../src/pages/admin/AdminDashboard.jsx#L16-L23)) |
| 1.5 → Ban giám đốc | **LỆCH** | Xem mục 6.2 |
| D6 → GV, D10 → GV | **SAI** | Xem mục 6.1(b) |

### 6.4 DFD "mức 2" (phân hệ Giáo viên)

| Tiến trình | Đánh giá | Ghi chú theo code |
|---|---|---|
| 2.1 Đăng nhập & tra cứu lịch dạy, DS lớp, sĩ số | **KHỚP** | Xác thực qua TaiKhoan, không qua D5 |
| 2.2 Đăng học liệu (Slide/PDF/Link) & giao bài/test (thời gian, deadline) | **KHỚP** | Thêm: "câu hỏi & đáp án trắc nghiệm" ghi vào D12/CauHoi |
| 2.2 "Lưu link online" vào D11 | **LỆCH** một phần | Link Zoom/Meet **của lớp** được ghi vào **D6 LopHoc** ([LearningTab.jsx:22-25](../src/components/classDetail/LearningTab.jsx#L22-L25)). Học liệu loại "Link" mới ghi vào D11 |
| 2.3 Điểm danh: Có mặt / Đi muộn / Vắng CP / Vắng KP + ghi chú | **KHỚP** | [constants.js:11-16](../src/data/constants.js#L11-L16) |
| 2.4 Chấm bài, nhận xét, công bố điểm | **KHỚP** | [ResultsTab.jsx](../src/components/classDetail/ResultsTab.jsx) |
| 2.4 "Tự chấm TN" | **LỆCH** | Tự chấm xảy ra **ngay lúc học viên nộp** (tiến trình 3.3), và bài test **được công bố luôn** (`published: true`, [learningService.js:42](../src/services/learningService.js#L42)). 2.4 chỉ còn "xem kết quả tự chấm" |
| 2.4 "Điểm tự luận" | **LỆCH** | Code có 1 cột điểm chung |
| *(không có)* Thống kê lớp dạy & xuất CSV | **LỆCH** (thiếu) | [TeacherStatsPage.jsx](../src/pages/teacher/TeacherStatsPage.jsx), đọc D13, D14 |
| *(không có)* Giáo viên gửi phản hồi | **LỆCH** (thiếu) | Ghi D8 ([SendFeedbackPage.jsx:36](../src/pages/shared/SendFeedbackPage.jsx#L36)) |
| Các luồng D11/D12/D13/D14 nối thẳng HV, PH | **SAI** | Xem mục 6.1(b) |

### 6.5 DFD "mức 3" (phân hệ Học viên / Phụ huynh)

| Tiến trình | Đánh giá | Ghi chú theo code |
|---|---|---|
| 3.1 Tìm hiểu gói học (lộ trình, học phí, lịch khai giảng) & gửi form | **KHỚP** | [PackageCards.jsx](../src/components/PackageCards.jsx), [RegistrationForm.jsx](../src/components/RegistrationForm.jsx) |
| 3.1 Phụ huynh đăng ký hộ (kèm SĐT PH) | **KHỚP** | Code đúng là lưu SĐT, điền sẵn thông tin của con |
| 3.1 tác nhân | **LỆCH** (thiếu) | Thêm **Khách**. Thêm luồng ra "lịch sử / trạng thái đơn đăng ký" ([CoursesPage.jsx:17](../src/pages/student/CoursesPage.jsx#L17), [ParentRegisterPage.jsx:19](../src/pages/parent/ParentRegisterPage.jsx#L19)) |
| 3.2 Đăng nhập, xem lịch, phòng, nút "Vào lớp Online"; PH liên kết con | **KHỚP** | Phụ huynh chọn con ở thanh trên cùng ([AppLayout.jsx:104-114](../src/components/layout/AppLayout.jsx#L104-L114)). Phụ huynh không có nút vào lớp, đúng |
| 3.3 Tải tài liệu, nộp Word/PDF/ảnh/ghi âm, làm test có đồng hồ, tự chấm | **KHỚP** | [StudentAssignmentsPage.jsx:122-127](../src/pages/student/StudentAssignmentsPage.jsx#L122-L127), [TakeTestPage.jsx](../src/pages/student/TakeTestPage.jsx) |
| 3.4 Theo dõi chuyên cần, điểm đã công bố (`DaCongBo = True`), nhận xét; gửi phản hồi | **KHỚP** | [StudentProgress.jsx](../src/components/StudentProgress.jsx), [constants.js:27-28](../src/data/constants.js#L27-L28) |
| D2 → Quản lý, D8 → Quản lý | **SAI** | Xem mục 6.1(b) |

### 6.6 Gợi ý DFD mức 1 đúng theo code

Gợi ý gồm 5 tác nhân (Khách, Quản lý đào tạo, Giáo viên, Học viên, Phụ huynh) và 14 tiến trình:

| # | Tiến trình | Tác nhân | Kho dữ liệu |
|---|---|---|---|
| 1 | Đăng nhập & đổi mật khẩu | Tất cả | TaiKhoan |
| 2 | Quản lý gói học | Quản lý | GoiHoc |
| 3 | Đăng ký gói học | Khách, Học viên, Phụ huynh | GoiHoc (đọc), DonDangKy (ghi) |
| 4 | Duyệt đơn & xếp lớp | Quản lý | DonDangKy, LopHoc, XepLop, HocVien, TaiKhoan, PhuHuynh |
| 5 | Quản lý lớp & hồ sơ học viên | Quản lý | LopHoc, GiaoVien, XepLop, HocVien |
| 6 | Quản lý thời khóa biểu (cảnh báo trùng, học bù) | Quản lý | LichHoc, LopHoc |
| 7 | Tra cứu lịch học / lịch dạy | Giáo viên, Học viên, Phụ huynh | LichHoc, LopHoc, XepLop |
| 8 | Đăng học liệu & giao bài | Giáo viên | HocLieu, BaiTapTest, LopHoc |
| 9 | Điểm danh | Giáo viên | DiemDanh |
| 10 | Nộp bài & làm bài test (tự chấm) | Học viên | BaiTapTest (đọc), BaiNop (ghi) |
| 11 | Chấm, nhận xét & công bố điểm | Giáo viên | BaiNop |
| 12 | Theo dõi kết quả học tập | Học viên, Phụ huynh | DiemDanh, BaiNop |
| 13 | Gửi & xử lý phản hồi | GV, HV, PH → Quản lý | PhanHoi |
| 14 | Thống kê & xuất báo cáo CSV | Quản lý, Giáo viên | tất cả kho học tập |

*(Nếu muốn gọn, có thể gộp 7 vào 1 và 12 vào 7, còn 12 tiến trình.)* Sau đó có thể vẽ DFD mức 2 cho 1–2 tiến trình phức tạp, ví dụ (4) Duyệt đơn & xếp lớp và (10) Làm bài test.

---

## 7. Danh sách sửa tài liệu, theo thứ tự ưu tiên

1. **DFD:** xóa các luồng nối thẳng kho ↔ tác nhân (6.1b). Tổ chức lại các mức (6.1a, 6.6).
2. **Vai trò:** bỏ Giáo vụ và Ban giám đốc. Đổi "Quản lý/Giáo vụ" thành "Quản lý đào tạo". Thêm tác nhân Khách. Áp dụng cho ER, ERD và DFD.
3. **ERD:** thêm bảng TaiKhoan, bỏ TenDangNhap/MatKhau khỏi các bảng hồ sơ. Bỏ các FK MaGiaoVu, `DonDangKy.MaPhuHuynh`, `HocLieu.MaLichHoc`, `PhanHoi.MaPhuHuynh`.
4. **ERD:** bổ sung các cột thiếu (4.2). Quan trọng nhất là `LichHoc.GioBatDau/GioKetThuc`, `BaiNop.NgayNop`, `DonDangKy.MaLopHoc`, `PhanHoi.NoiDungTraLoi`, `HocVien.TrangThai`, và bảng câu hỏi trắc nghiệm.
5. **ERD:** tách 2 thuộc tính đa trị (3.3). Sửa bản số `|<` thành `o<` (4.3). Đổi kiểu khóa sang `varchar`.
6. **ER:** cập nhật danh sách thực thể và quan hệ theo 3.1, 3.2. Cập nhật lại số đếm trong khung "Quy trình xây dựng ER".
7. **Giải thích sơ qua:** sửa theo bảng mục 2 và viết thêm phần giải thích DFD.

---

## Phụ lục: lỗi trong code phát hiện khi đối chiếu (không ảnh hưởng tài liệu)

Phần này nằm ngoài phạm vi sửa tài liệu, chỉ ghi lại để nhóm biết:

- **Xóa lớp** ([trainingService.js:73-77](../src/services/trainingService.js#L73-L77)) không xóa điểm danh, học liệu, bài tập, bài nộp của lớp. Hậu quả: ô "Bài chưa chấm" trên Dashboard ([AdminDashboard.jsx:50](../src/pages/admin/AdminDashboard.jsx#L50)) và tỷ lệ chuyên cần của học viên ([selectors.js:24-31](../src/services/selectors.js#L24-L31)) vẫn tính cả dữ liệu của lớp đã xóa.
- **Xóa gói học** chỉ kiểm tra lớp, không kiểm tra đơn đăng ký ([PackagesPage.jsx:42-49](../src/pages/admin/PackagesPage.jsx#L42-L49)). Đơn của gói đã xóa hiển thị tên gói là "—".
