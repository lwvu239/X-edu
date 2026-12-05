# X-EduManage – Hệ thống quản lý đào tạo Trung tâm Anh ngữ X

Bản **web demo** phục vụ thuyết minh và bảo vệ đồ án. Hệ thống có 4 vai trò (Quản lý đào tạo, Giảng viên, Học viên, Phụ huynh), có phân quyền và route guard. Dữ liệu dùng chung giữa các vai trò, nên thao tác của vai trò này hiển thị ngay ở vai trò khác.

- **Công nghệ:** React 18 + Vite 5 + Tailwind CSS 3 + React Router 6 + Recharts + lucide-react (icon)
- **Dữ liệu:** dữ liệu mẫu nằm trong `src/data/`, trạng thái giữ trong React Context và tự lưu vào `localStorage`. Chưa cần backend.

---

## 1. Cài đặt và chạy

Yêu cầu: **Node.js 18 trở lên**.

```bash
npm install
npm run dev
```

Trình duyệt sẽ tự mở `http://localhost:5173`.

Các lệnh khác:

| Lệnh | Tác dụng |
|---|---|
| `npm run build` | Build bản production vào thư mục `dist/` |
| `npm run preview` | Chạy thử bản đã build |

---

## 2. Tài khoản demo

Mật khẩu mặc định của **mọi tài khoản** là `123456`. Ở trang đăng nhập có 4 nút **"Đăng nhập nhanh"**, bấm là vào luôn.

| Vai trò | Email | Ghi chú |
|---|---|---|
| Quản lý đào tạo | `admin@xedu.vn` | Đoàn Thanh Mai |
| Giảng viên | `gv.lan@xedu.vn` | Cô Nguyễn Thị Lan, dạy lớp IF-01 và IF-02 |
| Học viên | `hv.minhanh@xedu.vn` | Phạm Minh Anh, lớp IF-01 |
| Phụ huynh | `ph.hoa@xedu.vn` | Nguyễn Thị Hoa, mẹ của Minh Anh (IF-01) và Minh Khôi (GT-01) |

Một số tài khoản khác: `gv.hung@xedu.vn` (lớp II-01), `gv.ha@xedu.vn` (lớp GT-01), `hv.khanhlinh@xedu.vn`, `ph.dung@xedu.vn`… Danh sách đầy đủ nằm trong `src/data/students.js`, `parents.js` và `teachers.js`.

> **Lưu ý khi demo trên Chrome:** Chrome có thể hiện cảnh báo "mật khẩu 123456 đã bị lộ" khi bạn gõ form đăng nhập. Đây là tính năng của trình duyệt. Bấm đóng là được, hoặc dùng nút "Đăng nhập nhanh" để không bị hỏi.

> **Ngày demo cố định:** hệ thống coi "hôm nay" là **04/12/2026** (`DEMO_TODAY` trong `src/data/config.js`) để dữ liệu mẫu luôn đúng ngữ cảnh.

---

## 3. Kịch bản demo luồng chính (khoảng 5 phút)

1. **Trang chủ** (`/`): bấm "Đăng ký ngay" ở một gói học, điền form rồi bấm **Gửi đăng ký**.
2. Đăng nhập **Quản lý**, vào *Gói học & Tuyển sinh* → tab *Danh sách đăng ký mới*:
   - Bấm **Xác nhận/Đóng phí** → trạng thái chuyển sang *Đã xác nhận*.
   - Bấm **Xếp lớp** và chọn lớp → trạng thái chuyển sang *Đã xếp lớp*. Hệ thống tự tạo hồ sơ học viên và tài khoản (email đã đăng ký / `123456`).
3. Đăng nhập **Giảng viên** (cô Lan), vào *Lớp học của tôi* → **IF-01**:
   - Tab *Điểm danh*: chọn buổi 04/12, tích trạng thái, bấm **Lưu điểm danh**.
   - Tab *Học tập & Bài tập*: bấm **Giao bài mới** (bài tập, hoặc bài test trắc nghiệm có thời gian làm bài).
4. Đăng nhập **Học viên** (Minh Anh), vào *Bài tập & Kiểm tra*:
   - **Nộp bài** "Speaking Part 1": chọn file hoặc bấm "Ghi âm trực tiếp" (giả lập).
   - **Làm bài** "Mini test Unit 1-3": đồng hồ đếm ngược, 10 câu trắc nghiệm, hệ thống tự chấm.
5. Quay lại **Giảng viên** → tab *Bài nộp & Kết quả*: nhập điểm và nhận xét, bấm **Lưu**, rồi bấm **Công bố điểm**.
6. **Học viên** vào *Kết quả học tập*, **Phụ huynh** vào *Tiến độ học tập*: cả hai thấy điểm, nhận xét và biểu đồ tiến bộ.
7. **Quản lý** vào *Thời khóa biểu*: ca học bù ngày 02/12 bị **tô đỏ** vì trùng giảng viên và trùng phòng P201. Bấm vào ca để sửa.
8. Kiểm tra phân quyền: khi đang đăng nhập Phụ huynh, gõ thẳng `/admin` vào thanh địa chỉ → hiện trang **403 – Không có quyền truy cập**.

Muốn đưa dữ liệu về như ban đầu: bấm **"Khôi phục dữ liệu mẫu"** ở cuối sidebar.

---

## 4. Cấu trúc thư mục

```
src/
├── main.jsx                 # Điểm khởi động, bọc các Provider
├── App.jsx                  # Khai báo toàn bộ route, chia nhánh theo vai trò
├── index.css                # Tailwind và các lớp CSS dùng chung (.btn, .card, .input, .table…)
├── data/                    # DỮ LIỆU MẪU (thay bằng database khi có backend)
│   ├── config.js            #   Ngày demo, mật khẩu mặc định, khóa localStorage
│   ├── constants.js         #   Vai trò, nhãn trạng thái, ca học, phòng học
│   ├── packages.js  teachers.js  students.js  parents.js  classes.js
│   ├── learning.js          #   Học liệu, bài tập/bài test, bài nộp
│   ├── requests.js          #   Đăng ký gói học, phản hồi
│   └── index.js             #   buildSeedData(): ghép dữ liệu, sinh lịch học và điểm danh
├── services/                # LỚP TRUY CẬP DỮ LIỆU (chỉ cần sửa ở đây khi đổi nguồn dữ liệu)
│   ├── storage.js           #   Đọc/ghi/khôi phục toàn bộ dữ liệu (đang dùng localStorage)
│   ├── authService.js       #   Đăng nhập, đổi mật khẩu
│   ├── trainingService.js   #   Gói học, đăng ký, lớp học, học viên, xếp lớp
│   ├── scheduleService.js   #   Ca học và thuật toán phát hiện trùng lịch
│   ├── learningService.js   #   Học liệu, giao bài, nộp bài, tự chấm, chấm điểm, điểm danh
│   ├── feedbackService.js   #   Phản hồi và hỗ trợ
│   └── selectors.js         #   Truy vấn và thống kê (chuyên cần, điểm TB, trạng thái bài…)
├── context/
│   ├── DataContext.jsx      # Giữ "database" trong state và cung cấp các action
│   ├── AuthContext.jsx      # Người dùng đang đăng nhập và hồ sơ đi kèm
│   └── UIContext.jsx        # Toast thông báo và hộp thoại xác nhận
├── components/
│   ├── ui.jsx               # Modal, Badge, StatCard, Tabs, SearchInput, EmptyState…
│   ├── RequireRole.jsx      # ROUTE GUARD và trang 403
│   ├── layout/              # AppLayout (sidebar + topbar) và menu theo vai trò
│   ├── classDetail/         # Các tab của trang chi tiết lớp (GV thao tác, QL chỉ xem)
│   ├── WeekSchedule.jsx     # Thời khóa biểu dạng lưới theo tuần (dùng cho cả 4 vai trò)
│   ├── StudentProgress.jsx  # Tiến độ học tập (dùng chung cho Học viên và Phụ huynh)
│   └── RegistrationForm.jsx, PackageCards.jsx, AttendanceHistory.jsx, Logo.jsx
├── pages/
│   ├── public/              # Trang chủ, Đăng nhập, 404
│   ├── admin/               # Dashboard, Gói học & Tuyển sinh, Học viên & Lớp, TKB, Phản hồi
│   ├── teacher/             # Lịch giảng dạy, Lớp của tôi, Thống kê
│   ├── student/             # Lịch học, Bài tập, Làm bài test, Kết quả, Khóa học
│   ├── parent/              # Lịch & điểm danh của con, Tiến độ, Đăng ký cho con
│   └── shared/              # Chi tiết lớp, Gửi phản hồi, Đổi mật khẩu
└── utils/                   # Xử lý ngày giờ, định dạng tiền, tìm kiếm không dấu, xuất CSV
```

### Luồng dữ liệu

```
Giao diện (pages)  →  actions trong DataContext  →  hàm service (db, dữ liệu) => db mới  →  setState  →  lưu localStorage
Giao diện (pages)  ←  selectors.js (tính chuyên cần, điểm TB…) ← db
```

Mọi hàm ghi trong `services/` đều là **hàm thuần**: nhận `db` cũ và trả về `db` mới, không sửa trực tiếp. Nhờ vậy dễ kiểm thử, và có thể thay từng hàm bằng lời gọi API.

---

## 5. Phân quyền được cài đặt thế nào

1. **Route guard:** trong `App.jsx`, mỗi nhánh `/admin`, `/teacher`, `/student`, `/parent` được bọc bởi `<RequireRole role="...">`. Chưa đăng nhập thì bị chuyển về `/login`. Đăng nhập sai vai trò thì thấy trang 403.
2. **Menu riêng:** `components/layout/navigation.js` khai báo menu của từng vai trò.
3. **Lọc dữ liệu theo người dùng:**
   - Giảng viên chỉ thấy các lớp có `teacherId` trùng với mình. Nếu mở URL của lớp khác sẽ bị chặn (`ClassDetailPage`).
   - Học viên chỉ thấy lớp mình học. Bài test phải thuộc lớp của học viên mới được làm (`TakeTestPage`).
   - Phụ huynh chỉ xem được các con đã liên kết (`parent.childIds`). Không có nút nộp bài hay làm bài thi.
   - Quản lý xem chi tiết lớp ở **chế độ chỉ xem** (`readOnly`): không điểm danh, không chấm điểm.

## 6. Chức năng làm thật và chức năng giả lập

| Làm thật (thay đổi dữ liệu, các vai trò thấy nhau) | Giả lập (có nhãn **DEMO**) |
|---|---|
| Đăng nhập và phân quyền, đổi mật khẩu | Xuất báo cáo: tạo file CSV từ dữ liệu thật |
| Đăng ký gói học, duyệt đăng ký, xếp lớp (tự tạo tài khoản) | Upload file: chỉ lưu tên file |
| Tạo/sửa/xóa gói học, lớp học, thêm/xóa học viên khỏi lớp | Ghi âm trực tiếp, tải tài liệu |
| Thời khóa biểu: thêm/sửa/xóa ca, học bù, cảnh báo trùng | Gửi email/SMS thông báo |
| Điểm danh, đăng học liệu, giao bài tập/bài test | Đăng ký thi thử |
| Nộp bài, làm test có đồng hồ đếm ngược và tự chấm | |
| Chấm điểm, nhận xét, công bố điểm | |
| Phản hồi: gửi và xử lý; Dashboard và thống kê | |

---

## 7. Thay dữ liệu mẫu bằng dữ liệu thật

### 7.1 Sửa dữ liệu mẫu

Sửa trực tiếp các file trong `src/data/`, sau đó bấm **"Khôi phục dữ liệu mẫu"** trong ứng dụng, hoặc xóa `localStorage` của trình duyệt. Nếu thay đổi cấu trúc dữ liệu, hãy đổi `STORAGE_KEY` trong `config.js` (ví dụ `xedu-db-v2`) để trình duyệt bỏ dữ liệu cũ.

### 7.2 Chuyển sang Supabase

**Bước 1. Tạo bảng.** Mỗi mảng trong `buildSeedData()` tương ứng với một bảng: `packages`, `teachers`, `students`, `parents`, `classes`, `sessions`, `attendance`, `materials`, `assignments`, `submissions`, `registrations`, `feedbacks`. Hai trường dạng mảng/đối tượng là `classes.studentIds` và `attendance.records`. Có thể lưu chúng dạng `jsonb`, hoặc tách thành bảng nối `class_students` và `attendance_records`.

**Bước 2. Cài thư viện và cấu hình.**

```bash
npm install @supabase/supabase-js
```

```js
// .env
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...

// src/services/supabaseClient.js
import { createClient } from '@supabase/supabase-js';
export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);
```

**Bước 3. Thay lớp lưu trữ** (`services/storage.js`): tải toàn bộ bảng khi khởi động.

```js
import { supabase } from './supabaseClient';
const TABLES = ['packages', 'teachers', 'students', 'parents', 'classes', 'sessions', 'attendance',
  'materials', 'assignments', 'submissions', 'registrations', 'feedbacks'];

export async function loadDB() {
  const results = await Promise.all(TABLES.map((t) => supabase.from(t).select('*')));
  return Object.fromEntries(TABLES.map((t, i) => [t, results[i].data || []]));
}
```

Trong `DataContext.jsx`, khởi tạo `useState(null)` rồi gọi `loadDB().then(setDb)` trong `useEffect`. Bỏ `saveDB` vì dữ liệu đã nằm trên server.

**Bước 4. Ghi dữ liệu lên server trong mỗi action.** Giữ nguyên các hàm thuần để cập nhật giao diện ngay (optimistic update), và gọi thêm API tương ứng:

```js
// DataContext.jsx
const wrap = (localFn, remoteFn) => async (...args) => {
  setDb((prev) => localFn(prev, ...args));    // cập nhật giao diện ngay
  if (remoteFn) await remoteFn(...args);      // ghi lên Supabase
};

createRegistration: wrap(training.createRegistration,
  (data) => supabase.from('registrations').insert({ ...data, status: 'Mới đăng ký' })),
```

**Bước 5. Đăng nhập và phân quyền.** Thay `authService.authenticate` bằng `supabase.auth.signInWithPassword({ email, password })`. Tạo bảng `profiles(id, role, ref_id)` để lưu vai trò. Ma trận phân quyền nên được bảo vệ thêm ở phía server bằng **Row Level Security**, ví dụ: giảng viên chỉ được `select` và `update` bảng `attendance` của lớp có `teacher_id = auth.uid()`.

### 7.3 Chuyển sang Firebase

Cách làm giống Supabase:

- Mỗi mảng dữ liệu là một **collection** trong Firestore.
- `loadDB()` dùng `getDocs(collection(db, 'students'))`. Muốn dữ liệu tự cập nhật giữa các máy thì dùng `onSnapshot`.
- Mỗi action gọi `addDoc`, `updateDoc` hoặc `deleteDoc`.
- Đăng nhập bằng `signInWithEmailAndPassword`. Vai trò lưu ở collection `users/{uid}`.
- Phân quyền phía server viết trong **Firestore Security Rules**.

Phần giao diện (`pages/`, `components/`) **không cần sửa**, vì giao diện chỉ làm việc với `useData()` và `selectors.js`.

---

## 8. Dữ liệu mẫu có sẵn

- 3 gói học: IELTS Foundation, IELTS Intensive, Tiếng Anh giao tiếp
- 4 lớp: IF-01, II-01, GT-01 (online), IF-02
- 3 giảng viên, 20 học viên, 12 phụ huynh (4 phụ huynh có 2 con)
- Lịch học sinh tự động từ 16/11 đến 31/12/2026, có sẵn điểm danh các buổi trước 04/12
- 9 bài tập/bài test, trong đó có bài test trắc nghiệm 10 câu "Mini test Unit 1-3" và bài quiz 5 câu
- Bài nộp đã chấm và chưa chấm, nhận xét của giảng viên, 4 đăng ký, 5 phản hồi
- 1 ca học bù được cố tình xếp trùng lịch để minh họa cảnh báo màu đỏ
