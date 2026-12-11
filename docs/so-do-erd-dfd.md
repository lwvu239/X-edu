# Sơ đồ ERD và DFD của X-EduManage (vẽ theo code)

- **Code căn cứ:** nhánh `main`, commit `dcddf43`
- **Nguồn dữ liệu:** `buildSeedData()` trong [src/data/index.js](../src/data/index.js) (mỗi mảng là một bảng), các hàm ghi trong [src/services/](../src/services/) và các trang trong [src/pages/](../src/pages/)
- **Cách xem:** mở file [so-do-erd-dfd.html](so-do-erd-dfd.html) bằng trình duyệt (cần Internet), hoặc xem ảnh trong [images/](images/). Các sơ đồ dùng bộ dàn trang ELK (`layout: elk`) để vẽ đường gấp khúc vuông góc; trình xem không hỗ trợ ELK sẽ vẽ bằng bố cục mặc định, kém gọn hơn.

---

## 1. ERD

### 1.1 Cách chuyển từ code sang bảng

Code lưu 13 mảng: `users`, `packages`, `teachers`, `students`, `parents`, `classes`, `sessions`, `attendance`, `materials`, `assignments`, `submissions`, `registrations`, `feedbacks`. Một số trường trong đó là danh sách. Để đạt chuẩn 1NF, mỗi danh sách được tách thành một bảng riêng. Kết quả là 19 bảng:

| Dữ liệu trong code | Bảng trong ERD |
|---|---|
| `users` | TaiKhoan |
| `packages` | GoiHoc |
| `packages[].startDates[]` | LichKhaiGiang |
| `registrations` | DonDangKy |
| `teachers` | GiaoVien |
| `parents` | PhuHuynh (`childIds[]` không thành bảng, vì đã suy ra được từ `HocVien.MaPhuHuynh`) |
| `students` | HocVien |
| `classes` | LopHoc |
| `classes[].studentIds[]` | XepLop |
| `sessions` | LichHoc |
| `attendance` | PhieuDiemDanh |
| `attendance[].records[]` | ChiTietDiemDanh |
| `materials` | HocLieu |
| `assignments` | BaiTapTest |
| `assignments[].questions[]` | CauHoi |
| `submissions` | BaiNop |
| `submissions[].files[]` | TepBaiLam |
| `submissions[].answers{}` | CauTraLoi |
| `feedbacks` | PhanHoi |

Những trường sau **không** đưa vào ERD vì trùng lặp hoặc chỉ dùng cho giao diện:

- `attendance[].classId`, `attendance[].date`: suy ra được từ buổi học (`sessionId`).
- `feedbacks[].senderName`, `feedbacks[].role`: suy ra được từ tài khoản gửi (`userId`).
- `parents[].childIds`: suy ra được từ `students[].parentId`.
- `classes[].pattern`: lịch lặp hằng tuần, chỉ dùng để sinh dữ liệu mẫu. Lớp tạo mới có `pattern: []`.
- `classes[].color`: màu hiển thị trên thời khóa biểu.

Điểm danh tách thành 2 bảng vì thời điểm lưu (`savedAt`) thuộc về cả buổi, không thuộc về từng học viên. Nếu gộp vào một bảng thì `ThoiGianLuu` chỉ phụ thuộc vào một phần khóa (`MaLichHoc`), vi phạm 2NF.

### 1.2 Sơ đồ

Ảnh: [images/erd.png](images/erd.png)

Ký hiệu bản số (crow's foot): `||` đúng 1, `o|` 0 hoặc 1, `|{` 1 hoặc nhiều, `o{` 0 hoặc nhiều. Phần chữ trong ngoặc kép bên phải mỗi cột là tên trường trong code.

```mermaid
---
config:
  layout: elk
  elk:
    nodePlacementStrategy: NETWORK_SIMPLEX
---
erDiagram
    TaiKhoan {
        string MaTaiKhoan PK "id (U-S01, U-ADMIN)"
        string Email UK "email, dùng để đăng nhập"
        string MatKhau "password"
        string VaiTro "role: admin, teacher, student, parent"
        string HoTen "name"
        string MaHoSo FK "refId: GV, HV hoặc PH; null với admin"
    }
    GoiHoc {
        string MaGoiHoc PK "id (P1)"
        string TenGoiHoc "name"
        string TrinhDo "level"
        int SoBuoi "sessions"
        decimal HocPhi "fee"
        string MoTa "description"
    }
    LichKhaiGiang {
        string MaGoiHoc PK, FK "packageId"
        date NgayKhaiGiang PK "startDates[]"
    }
    DonDangKy {
        string MaDonDangKy PK "id (R01)"
        string MaGoiHoc FK "packageId"
        string MaHocVien FK "studentId, null khi Khách đăng ký"
        string MaLopHoc FK "classId, ghi khi xếp lớp"
        string HoTen "name"
        date NgaySinh "dob"
        string SDT "phone"
        string Email "email"
        string SDTPhuHuynh "parentPhone"
        string CaHocMongMuon "preferredShift"
        string GhiChu "note"
        string NguonDangKy "source: Website, Học viên, Phụ huynh"
        string TrangThai "status: Mới đăng ký, Đã xác nhận, Đã xếp lớp, Đã hủy"
        datetime NgayDangKy "createdAt"
    }
    GiaoVien {
        string MaGiaoVien PK "id (T1)"
        string HoTen "name"
        string Email "email"
        string SDT "phone"
        string ChuyenMon "specialty"
    }
    PhuHuynh {
        string MaPhuHuynh PK "id (PH01)"
        string HoTen "name"
        string SDT "phone, dùng để tự liên kết khi xếp lớp"
        string Email "email"
        string QuanHe "relation: Bố, Mẹ"
    }
    HocVien {
        string MaHocVien PK "id (S01)"
        string MaPhuHuynh FK "parentId, null với học viên trưởng thành"
        string HoTen "name"
        string GioiTinh "gender"
        date NgaySinh "dob"
        string SDT "phone"
        string Email "email"
        string SDTPhuHuynh "parentPhone"
        string TrangThai "status: Đang học, Chờ xếp lớp, Bảo lưu, Hoàn thành"
        date NgayNhapHoc "joinedAt"
    }
    LopHoc {
        string MaLopHoc PK "id (C1)"
        string MaLop UK "code (IF-01)"
        string TenLop "name"
        string MaGoiHoc FK "packageId"
        string MaGiaoVien FK "teacherId"
        string PhongHoc "room"
        string LinkOnline "onlineLink"
        int SiSoToiDa "maxSize"
        date NgayBatDau "startDate"
    }
    XepLop {
        string MaLopHoc PK, FK "classes[].id"
        string MaHocVien PK, FK "classes[].studentIds[]"
    }
    LichHoc {
        string MaLichHoc PK "id (SS-C1-2026-12-04)"
        string MaLopHoc FK "classId"
        date NgayHoc "date"
        time GioBatDau "start"
        time GioKetThuc "end"
        string PhongHoc "room"
        string LinkOnline "onlineLink"
        string LoaiCa "type: Thường, Học bù"
        string GhiChu "note"
    }
    PhieuDiemDanh {
        string MaPhieu PK "id (AT-...)"
        string MaLichHoc FK, UK "sessionId, mỗi buổi 1 phiếu"
        datetime ThoiGianLuu "savedAt"
    }
    ChiTietDiemDanh {
        string MaPhieu PK, FK "attendance[].id"
        string MaHocVien PK, FK "records[].studentId"
        string TrangThai "status: present, late, excused, absent"
        string GhiChu "records[].note"
    }
    HocLieu {
        string MaHocLieu PK "id (M1)"
        string MaLopHoc FK "classId"
        string TieuDe "title"
        string LoaiTaiLieu "type: Slide, PDF, Link"
        string DuongDan "url"
        datetime NgayDang "createdAt"
    }
    BaiTapTest {
        string MaBaiTap PK "id (A01)"
        string MaLopHoc FK "classId"
        string LoaiBai "type: Bài tập, Bài test"
        string TieuDe "title"
        string MoTa "description"
        datetime HanNop "deadline"
        int ThoiGianLamBai "duration (phút), null với Bài tập"
        datetime NgayGiao "createdAt"
    }
    CauHoi {
        string MaBaiTap PK, FK "assignments[].id"
        int ThuTu PK "vị trí trong questions[]"
        string NoiDung "q"
        string PhuongAnA "options[0]"
        string PhuongAnB "options[1]"
        string PhuongAnC "options[2]"
        string PhuongAnD "options[3]"
        int DapAnDung "answer (0..3)"
    }
    BaiNop {
        string MaBaiNop PK "id (SB01)"
        string MaBaiTap FK "assignmentId"
        string MaHocVien FK "studentId; cặp (MaBaiTap, MaHocVien) là duy nhất"
        datetime NgayNop "submittedAt"
        string LoiNhan "note"
        decimal DiemTuDong "autoScore, máy chấm bài test"
        decimal Diem "score, null là chưa chấm"
        string NhanXet "comment"
        boolean DaCongBo "published"
        datetime NgayCham "gradedAt"
    }
    TepBaiLam {
        string MaBaiNop PK, FK "submissions[].id"
        int ThuTu PK "vị trí trong files[]"
        string TenTep "files[].name"
        string LoaiTep "files[].type"
    }
    CauTraLoi {
        string MaBaiNop PK, FK "submissions[].id"
        int ThuTu PK "khóa của answers{}"
        int PhuongAnChon "giá trị của answers{}"
    }
    PhanHoi {
        string MaPhanHoi PK "id (F01)"
        string MaTaiKhoanGui FK "userId"
        string MaHocVien FK "studentId, học viên liên quan; null khi GV gửi"
        string LoaiPhanHoi "type"
        string TieuDe "title"
        string NoiDung "content"
        string TrangThai "status: Mới, Đang xử lý, Đã xử lý"
        string NoiDungTraLoi "response"
        datetime NgayGui "createdAt"
    }

    GiaoVien |o--|| TaiKhoan : "đăng nhập bằng"
    HocVien |o--|| TaiKhoan : "đăng nhập bằng"
    PhuHuynh |o--|| TaiKhoan : "đăng nhập bằng"

    GoiHoc ||--o{ LichKhaiGiang : "có"
    GoiHoc ||--o{ DonDangKy : "được đăng ký"
    GoiHoc ||--o{ LopHoc : "mở"
    HocVien |o--o{ DonDangKy : "gửi"
    LopHoc |o--o{ DonDangKy : "được xếp vào"

    PhuHuynh |o--o{ HocVien : "theo dõi"
    GiaoVien ||--o{ LopHoc : "giảng dạy"
    LopHoc ||--o{ XepLop : "gồm"
    HocVien ||--o{ XepLop : "học"
    LopHoc ||--o{ LichHoc : "có ca"

    LichHoc ||--o| PhieuDiemDanh : "được điểm danh"
    PhieuDiemDanh ||--o{ ChiTietDiemDanh : "gồm"
    HocVien ||--o{ ChiTietDiemDanh : "có"

    LopHoc ||--o{ HocLieu : "chứa"
    LopHoc ||--o{ BaiTapTest : "giao"
    BaiTapTest ||--o{ CauHoi : "gồm"
    BaiTapTest ||--o{ BaiNop : "nhận"
    HocVien ||--o{ BaiNop : "nộp"
    BaiNop ||--o{ TepBaiLam : "đính kèm"
    BaiNop ||--o{ CauTraLoi : "gồm"

    TaiKhoan ||--o{ PhanHoi : "gửi"
    HocVien |o--o{ PhanHoi : "liên quan"
```

### 1.3 Ghi chú

1. **Tài khoản và hồ sơ.** `TaiKhoan.MaHoSo` trỏ tới GiaoVien, HocVien hoặc PhuHuynh tùy theo `VaiTro`. Đây là khóa ngoại đa hình: cơ sở dữ liệu không ràng buộc được bằng một FK duy nhất. Tài khoản `admin` (Quản lý đào tạo) không có bảng hồ sơ, nên `MaHoSo = null`.
2. **Trạng thái nộp bài không lưu.** Các nhãn "Đúng hạn", "Nộp muộn", "Chưa nộp", "Quá hạn" được tính từ `NgayNop` và `HanNop` ([selectors.js](../src/services/selectors.js)).
3. **Sĩ số không lưu.** Sĩ số là số dòng XepLop của lớp.
4. **Một học viên chỉ có một bài nộp cho mỗi bài.** Nộp lại thì ghi đè bài cũ ([learningService.js](../src/services/learningService.js), `submitAssignment` và `submitTest`).
5. **Bản số "0".** Đa số quan hệ có đầu `o{` vì code cho phép bằng 0: gói mới chưa có lớp, lớp mới chưa có học viên, bài mới giao chưa có bài nộp, giáo viên chưa được phân công lớp…

---

## 2. DFD

Sơ đồ DFD đã được vẽ lại theo ký hiệu Yourdon–Coad và Gane–Sarson, xem [so-do-dfd.html](so-do-dfd.html) và các ảnh `images/dfd-yourdon-*.png`, `images/dfd-gane-sarson-*.png`.
