# Những vấn đề cần sửa trong tài liệu "Sơ đồ"

Tài liệu này liệt kê những chỗ cần sửa trong Google Doc "Sơ đồ" để tài liệu khớp với code X-EduManage và đúng quy tắc vẽ ERD/DFD. Mỗi mục ghi rõ: vị trí, hiện tại đang thế nào, và cần sửa thành gì. Đánh dấu `[x]` vào ô khi đã sửa xong.

Lý do chi tiết và vị trí trong code của từng mục nằm ở file [doi-chieu-so-do-voi-code.md](doi-chieu-so-do-voi-code.md).

**Thứ tự nên làm:** Phần A (áp dụng cho mọi sơ đồ) → Phần D (DFD) → Phần C (ERD) → Phần B (ER) → Phần E (phần giải thích).

---

## A. Sửa chung cho mọi sơ đồ

- [ ] **Bỏ "Giáo vụ".** Hệ thống chỉ có một vai trò quản trị là **Quản lý đào tạo**. Đổi mọi chữ "Quản lý / Giáo vụ" thành "Quản lý đào tạo".
- [ ] **Bỏ "Ban giám đốc".** Hệ thống không có tài khoản Ban giám đốc. Báo cáo do Quản lý đào tạo tự xuất ra file CSV khi cần.
- [x] **Tên gọi "Giáo viên"** đã thống nhất với giao diện của hệ thống (code đã đổi "Giảng viên" thành "Giáo viên").
- [ ] **Thêm tác nhân "Khách":** người chưa có tài khoản, xem gói học và gửi form đăng ký ở trang chủ.
- [ ] **Thêm "Tài khoản":** mọi vai trò đăng nhập bằng **email + mật khẩu** qua một bảng tài khoản chung. Tên đăng nhập và mật khẩu không nằm trong bảng hồ sơ của từng vai trò.

---

## B. Sơ đồ ER

### B1. Thực thể

- [ ] Xóa thực thể **GIÁO VỤ** cùng các thuộc tính của nó.
- [ ] Thêm thực thể **TÀI KHOẢN**, gồm: MaTaiKhoan (khóa), Email, MatKhau, VaiTro, HoTen.
- [ ] Đổi tên **GIÁO VIÊN** thành **GIÁO VIÊN**.

### B2. Mối quan hệ

**Xóa 6 quan hệ:**

| Quan hệ cần xóa | Lý do |
|---|---|
| XỬ LÝ (Giáo vụ – Đơn đăng ký) | Không còn Giáo vụ |
| QUẢN LÝ (Giáo vụ – Lớp học) | Không còn Giáo vụ |
| TIẾP NHẬN (Giáo vụ – Phản hồi) | Không còn Giáo vụ |
| ĐĂNG KÝ HỘ (Phụ huynh – Đơn đăng ký) | Đơn chỉ lưu SĐT phụ huynh, không lưu mã phụ huynh |
| GẮN BUỔI (Lịch học – Học liệu) | Học liệu chỉ gắn với lớp, không gắn với buổi học |
| PHẢN ÁNH (Phụ huynh – Phản hồi) | Thay bằng quan hệ GỬI ở dưới |

**Thêm 2 quan hệ:**

| Quan hệ cần thêm | Bản số | Lý do |
|---|---|---|
| GỬI (Tài khoản – Phản hồi) | 1 – N | Giáo viên, học viên, phụ huynh đều gửi phản hồi qua tài khoản |
| XẾP VÀO (Lớp học – Đơn đăng ký) | 1 – N | Khi xếp lớp, đơn được ghi lại lớp mà học viên được xếp vào |

**Sửa nghĩa 1 quan hệ:**

- [ ] **GÓP Ý (Học viên – Phản hồi):** đổi nghĩa thành "phản hồi **liên quan đến** học viên". Học viên ở đây có thể là chính người gửi, hoặc là con mà phụ huynh nói đến.

### B3. Khung "Quy trình xây dựng ER"

- [ ] **Bước 2:** cập nhật danh sách 11 thực thể: bỏ Giáo vụ, thêm Tài khoản.
- [ ] **Bước 5:** cập nhật số quan hệ. Từ 18 quan hệ, xóa 6 và thêm 2, còn **14 quan hệ** (11 quan hệ 1:N + 3 quan hệ N:N). Sửa lại danh sách tên các quan hệ cho khớp.
- [ ] **Bước 7:** cập nhật số bảng và số mũi tên khóa ngoại theo ERD mới. Bỏ câu "đối chiếu 100%" cho đến khi đã kiểm tra lại.

---

## C. ERD

### C1. Sửa chung

- [ ] **Đổi kiểu khóa từ `int` sang `varchar`.** Mã trong hệ thống có dạng chuỗi: P1, C1, S01, PH01…
- [ ] **Xóa cột `TenDangNhap` và `MatKhau`** khỏi các bảng GiaoVien, HocVien, PhuHuynh. Hai thông tin này chuyển sang bảng TaiKhoan.
- [ ] **Sửa bản số ở các đường liên kết.** Nhiều đầu đang vẽ `|<` (bắt buộc ít nhất 1) ở chỗ có thể không có bản ghi nào. Đổi thành `o<` (0 hoặc nhiều) ở các đường sau:
  - GoiHoc → DonDangKy, GoiHoc → LopHoc
  - GiaoVien → LopHoc
  - LopHoc → XepLop, LopHoc → LichHoc, LopHoc → HocLieu, LopHoc → BaiTapTest
  - HocVien → XepLop, HocVien → DiemDanh, HocVien → BaiNop, HocVien → DonDangKy
  - BaiTapTest → BaiNop
  - PhuHuynh → HocVien

### C2. Xóa bảng

- [ ] Xóa bảng **GiaoVu** và mọi đường nối tới nó.

### C3. Thêm bảng mới

| Bảng | Cột | Lý do |
|---|---|---|
| TaiKhoan | **MaTaiKhoan**, Email, MatKhau, VaiTro, HoTen, MaHoSo | Bảng đăng nhập chung cho mọi vai trò |
| LichKhaiGiang | **MaGoiHoc** (FK), **NgayKhaiGiang** | Một gói học có nhiều ngày khai giảng. Đây là thuộc tính đa trị, phải tách bảng |
| TepBaiLam | **MaTep**, MaBaiNop (FK), TenTep, LoaiTep | Một bài nộp có thể có nhiều tệp. Đây là thuộc tính đa trị, phải tách bảng |
| CauHoi | **MaCauHoi**, MaBaiTap (FK), ThuTu, NoiDung, PhuongAnA, PhuongAnB, PhuongAnC, PhuongAnD, DapAnDung | Bài test trắc nghiệm cần lưu câu hỏi và đáp án đúng thì mới tự chấm được |

### C4. Sửa từng bảng

| Bảng | Xóa cột | Sửa cột | Thêm cột |
|---|---|---|---|
| **GoiHoc** | LichKhaiGiang (chuyển sang bảng mới) | LoTrinh → tách thành **TrinhDo** và **MoTa** | — |
| **DonDangKy** | MaPhuHuynh, MaGiaoVu | ThongTinHocVien → tách thành **HoTen, NgaySinh, SDT, Email** | MaLopHoc (FK, có thể trống), NguonDangKy, GhiChu, NgayDangKy |
| **GiaoVien** | TenDangNhap, MatKhau | — | Email, SDT, ChuyenMon |
| **PhuHuynh** | TenDangNhap, MatKhau | — | Email, QuanHe |
| **HocVien** | TenDangNhap, MatKhau | — | NgaySinh, GioiTinh, Email, TrangThai, NgayNhapHoc, SDTPhuHuynh |
| **LopHoc** | MaGiaoVu | — | MaLop, PhongHoc, LinkOnline, SiSoToiDa, NgayBatDau |
| **XepLop** | — | — | — (giữ nguyên) |
| **LichHoc** | — | CaHoc → tách thành **GioBatDau** và **GioKetThuc** | GhiChu |
| **DiemDanh** | — | — | ThoiGianLuu |
| **HocLieu** | MaLichHoc | — | NgayDang |
| **BaiTapTest** | — | DeBai → đổi tên thành **MoTa** | TieuDe, NgayGiao |
| **BaiNop** | TepBaiLam (chuyển sang bảng mới), TrangThaiNop | DiemTracNghiem → **DiemTuDong**; DiemTuLuan → **Diem** | NgayNop, LoiNhan, BaiLamTracNghiem, NgayCham |
| **PhanHoi** | MaGiaoVu, MaPhuHuynh | — | MaTaiKhoanGui (FK), TieuDe, NoiDungTraLoi, NgayGui |

Một số giá trị cần ghi chú:

- **DonDangKy.TrangThaiXuLy** gồm 4 giá trị: Mới đăng ký / Đã xác nhận / Đã xếp lớp / **Đã hủy**.
- **HocVien.TrangThai** gồm 4 giá trị: Đang học / Chờ xếp lớp / Bảo lưu / Hoàn thành.
- **TrangThaiNop** không lưu thành cột. Hệ thống tính ra từ ngày nộp và hạn nộp: Đã nộp / Nộp muộn / Chưa nộp / Trễ hạn.

Sau khi sửa, ERD có **17 bảng**.

### C5. Hình "Từ ER Diagram → các bảng trong CSDL"

- [ ] Vẽ lại hình này theo ERD mới: 17 bảng, cập nhật lại số mũi tên khóa ngoại và phần ghi chú bên dưới.

---

## D. DFD

### D1. Lỗi phương pháp (quan trọng nhất)

- [ ] **Xóa mọi luồng nối thẳng giữa kho dữ liệu và tác nhân ngoài.** Trong DFD, mọi luồng phải đi qua một tiến trình. Các luồng cần xóa:

| Hình | Luồng cần xóa |
|---|---|
| Mức 1 | D6 LopHoc → Giáo viên ("Phân công lớp"); D10 LichHoc → Giáo viên ("Lịch giảng dạy") |
| Mức 2 | D11 → Học viên ("Học liệu / link"); D12 → Học viên ("Đề BT / Test"); Học viên → D14 ("Nộp bài làm"); D13 → Phụ huynh ("KQ điểm danh"); D14 → Phụ huynh và D14 → Học viên ("Điểm & nhận xét đã công bố") |
| Mức 3 | D2 → Quản lý ("Đơn đăng ký mới"); D8 → Quản lý ("Phản hồi HV & PH") |

- [ ] **Sửa cách chia mức.** Hiện tại "mức 1, 2, 3" là ba phân hệ theo vai trò, không phải mức phân rã, nên mức 0 và mức 1 không cân bằng. Chọn một trong hai cách:
  - **Cách 1 (nên làm):** gộp thành **một DFD mức 1** chứa đủ các tiến trình của mọi vai trò (gợi ý ở mục D6). Sau đó vẽ DFD mức 2 cho 1–2 tiến trình phức tạp.
  - **Cách 2 (sửa nhanh):** giữ ba hình nhưng đổi tên thành "DFD mức 1 – phân hệ Quản lý", "DFD mức 1 – phân hệ Giáo viên", "DFD mức 1 – phân hệ Học viên & Phụ huynh".
- [ ] **Đổi tên kho D3** từ "GiaoVu" thành **"TaiKhoan"**. Đánh số lại các kho dữ liệu nếu thêm kho mới.

### D2. DFD mức 0

- [ ] Sửa dòng "Phân quyền" trong tiến trình 0 thành: **"Quản lý đào tạo, Giáo viên, Học viên, Phụ huynh"**.
- [ ] Xóa tác nhân **Ban giám đốc**. Chuyển luồng "File báo cáo" thành **"File báo cáo CSV" → Quản lý đào tạo**.
- [ ] Thêm tác nhân **Khách**, gồm 2 luồng:
  - Khách → hệ thống: "Form đăng ký gói học"
  - Hệ thống → Khách: "Thông tin gói học"
- [ ] **Quản lý → hệ thống:** thêm "cập nhật trạng thái học viên", "yêu cầu xuất báo cáo".
- [ ] **Hệ thống → Quản lý:** sửa "phản hồi HV/PH" thành "phản hồi HV/PH/GV".
- [ ] **Giáo viên → hệ thống:** sửa "điểm tự luận" thành "điểm"; thêm "phản hồi / đề xuất đổi lịch, phòng".
- [ ] **Hệ thống → Giáo viên:** thêm "thống kê lớp dạy", "kết quả xử lý phản hồi".
- [ ] **Hệ thống → Học viên:** thêm "trạng thái đơn đăng ký", "kết quả xử lý góp ý".
- [ ] **Hệ thống → Phụ huynh:** thêm "lịch sử đăng ký".

### D3. DFD "mức 1" (phân hệ Quản lý)

- [ ] **1.1:** đổi "cấp lại TK" thành **"đổi mật khẩu"**. Kho xác thực đổi từ D3 GiaoVu thành **TaiKhoan**.
- [ ] **1.2:** sửa nhãn "(Mới → Xác nhận → Xếp lớp)" thành **"(Mới → Xác nhận → Xếp lớp / Hủy)"**.
- [ ] **1.2:** thêm các luồng ghi khi xếp lớp. Hệ thống tự tạo hồ sơ học viên và tài khoản, rồi tự liên kết phụ huynh theo SĐT:
  - 1.2 → D9 HocVien
  - 1.2 → TaiKhoan
  - 1.2 → D4 PhuHuynh
  - 1.2 → D7 XepLop
- [ ] **1.3:** đổi luồng "Hồ sơ học viên" thành **hai chiều**, vì Quản lý có sửa trạng thái học viên.
- [ ] **1.4:** thêm **Giáo viên** là tác nhân gửi phản hồi.
- [ ] **1.5:** thêm các luồng đọc từ D2 (đăng ký mới), D8 (phản hồi chưa xử lý), D9 (học viên), D10 (ca học hôm nay). Đổi đầu ra từ "Ban giám đốc" thành **Quản lý đào tạo**.
- [ ] Thay hai luồng D6 → Giáo viên và D10 → Giáo viên bằng **một luồng từ tiến trình 1.3 → Giáo viên**.

### D4. DFD "mức 2" (phân hệ Giáo viên)

- [ ] **2.1:** đổi kho xác thực từ D5 GiaoVien thành **TaiKhoan**.
- [ ] **2.2:** thêm luồng **"Link học online của lớp" → D6 LopHoc**. Học liệu loại Link vẫn ghi vào D11.
- [ ] **2.2:** thêm luồng **"Câu hỏi & đáp án trắc nghiệm" → kho CauHoi**.
- [ ] **2.4:** bỏ "Tự chấm TN" khỏi tiến trình này. Hệ thống tự chấm và công bố bài test ngay khi học viên nộp (thuộc tiến trình 3.3). Sửa "nhập TL" thành **"nhập điểm"**.
- [ ] Thêm tiến trình **"Thống kê lớp dạy & xuất CSV"**, đọc D13 và D14.
- [ ] Thêm tiến trình **"Gửi phản hồi"**: Giáo viên → D8 PhanHoi.

### D5. DFD "mức 3" (phân hệ Học viên / Phụ huynh)

- [ ] **3.1:** thêm tác nhân **Khách**. Thêm luồng ra **"Trạng thái / lịch sử đơn đăng ký"** cho Học viên và Phụ huynh.
- [ ] **3.2:** đổi kho xác thực từ D9 HocVien và D4 PhuHuynh thành **TaiKhoan**. Vẫn giữ D4 cho luồng "liên kết con".
- [ ] **3.3:** thêm luồng **"Lưu bài nộp & tự chấm TN" → công bố ngay** (đánh dấu đã công bố).

### D6. Gợi ý danh sách tiến trình cho DFD mức 1 (nếu làm theo Cách 1)

| # | Tiến trình | Tác nhân |
|---|---|---|
| 1 | Đăng nhập & đổi mật khẩu | Tất cả |
| 2 | Quản lý gói học | Quản lý |
| 3 | Đăng ký gói học | Khách, Học viên, Phụ huynh |
| 4 | Duyệt đơn & xếp lớp | Quản lý |
| 5 | Quản lý lớp & hồ sơ học viên | Quản lý |
| 6 | Quản lý thời khóa biểu (cảnh báo trùng, học bù) | Quản lý |
| 7 | Tra cứu lịch học / lịch dạy | Giáo viên, Học viên, Phụ huynh |
| 8 | Đăng học liệu & giao bài | Giáo viên |
| 9 | Điểm danh | Giáo viên |
| 10 | Nộp bài & làm bài test (tự chấm) | Học viên |
| 11 | Chấm, nhận xét & công bố điểm | Giáo viên |
| 12 | Theo dõi kết quả học tập | Học viên, Phụ huynh |
| 13 | Gửi & xử lý phản hồi | Giáo viên, Học viên, Phụ huynh → Quản lý |
| 14 | Thống kê & xuất báo cáo CSV | Quản lý, Giáo viên |

---

## E. Phần "Giải thích sơ qua"

### E1. Sơ đồ ERD

- [ ] **Bảng ký hiệu đường liên kết:** thêm dòng **`o<` là 0 hoặc nhiều (có thể không có, hoặc có nhiều)**.
- [ ] **Ví dụ "Cách nối liên kết":** đổi từ "Mã phụ huynh có trong bảng Phụ huynh và Đơn đăng ký" thành:

  > Mã phụ huynh có trong cả bảng **Phụ huynh** và bảng **Học viên**, nên hai bảng này nối được với nhau.

- [ ] **Ví dụ "Mục đích liên kết":** đổi thành:

  > Trong bảng Học viên có mã phụ huynh = PH01. Từ mã này, liên kết sang bảng Phụ huynh sẽ biết phụ huynh tên gì, số điện thoại, email và quan hệ (bố hay mẹ).

  Bỏ ý "mật khẩu là gì, tên đăng nhập là gì". Thông tin này nằm ở bảng Tài khoản, và mật khẩu không phải là thứ để tra cứu.

### E2. Sơ đồ ER

- [ ] **Sửa quy tắc chuyển ER sang bảng.** Câu hiện tại *"thực thể và quan hệ nào có thuộc tính thì là 1 bảng"* là sai. Thay bằng:

  > - Mỗi **thực thể** (hình chữ nhật) là một bảng.
  > - Quan hệ **N:N** (hình thoi) luôn thành một bảng trung gian, dù có thuộc tính hay không. Ví dụ: XẾP LỚP → bảng XepLop.
  > - Quan hệ **1:N** không thành bảng. Khóa chính của bên 1 được đưa sang bên N làm khóa ngoại.
  > - **Thuộc tính đa trị** (ô van kép) được tách thành một bảng riêng. Ví dụ: LichKhaiGiang → bảng LichKhaiGiang.

- [ ] **Sửa câu ví dụ** thành: *"Gói học (1) – đăng ký – (N) Đơn đăng ký: một gói học có thể có nhiều đơn đăng ký, nhưng mỗi đơn chỉ đăng ký đúng một gói học."*

### E3. Thêm phần giải thích DFD (hiện chưa có)

- [ ] Viết thêm mục **"Sơ đồ DFD"**, gồm các ý:
  - **Tác nhân ngoài** (hình chữ nhật xanh): người dùng hệ thống, gồm Khách, Quản lý đào tạo, Giáo viên, Học viên, Phụ huynh.
  - **Tiến trình** (hình chữ nhật vàng): công việc hệ thống xử lý.
  - **Kho dữ liệu** (D1, D2…): các bảng trong CSDL.
  - **Luồng dữ liệu** (mũi tên): dữ liệu đi từ đâu tới đâu.
  - **Ý nghĩa các mức:** mức 0 xem cả hệ thống là một khối; mức 1 tách thành các chức năng chính; mức 2 chi tiết một chức năng của mức 1.
  - **Quy tắc:** mọi luồng phải đi qua một tiến trình. Tác nhân không được đọc hay ghi thẳng vào kho dữ liệu.
