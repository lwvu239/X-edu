// ===== TRANG CHỦ CÔNG KHAI =====
// Giới thiệu trung tâm, danh sách gói học, nút "Đăng ký ngay" mở form đăng ký.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Users, Award, Laptop, Phone, Mail, MapPin, LogIn } from 'lucide-react';
import Logo from '../../components/Logo';
import PackageCards from '../../components/PackageCards';
import RegistrationForm from '../../components/RegistrationForm';
import { Avatar } from '../../components/ui';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../data/constants';

export default function HomePage() {
  const { db } = useData();
  const { user } = useAuth();
  const [selected, setSelected] = useState(null);

  return (
    <div className="min-h-screen bg-white">
      {/* Thanh điều hướng */}
      <header className="sticky top-0 z-20 border-b border-slate-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Logo />
          <nav className="hidden gap-6 text-sm font-medium text-slate-600 md:flex">
            <a href="#goi-hoc" className="hover:text-blue-600">Khóa học</a>
            <a href="#giang-vien" className="hover:text-blue-600">Giảng viên</a>
            <a href="#lien-he" className="hover:text-blue-600">Liên hệ</a>
          </nav>
          {user ? (
            <Link to={ROLES[user.role].home} className="btn btn-primary">Vào hệ thống</Link>
          ) : (
            <Link to="/login" className="btn btn-primary"><LogIn className="h-4 w-4" /> Đăng nhập</Link>
          )}
        </div>
      </header>

      {/* Banner */}
      <section className="bg-gradient-to-b from-blue-50 to-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">Khai giảng tháng 12/2026</span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight text-slate-900 md:text-5xl">
              Chinh phục IELTS & Tiếng Anh giao tiếp cùng <span className="text-blue-600">Trung tâm Anh ngữ X</span>
            </h1>
            <p className="mt-4 text-lg text-slate-600">Lộ trình rõ ràng, lớp nhỏ, giảng viên 8.0+ và hệ thống theo dõi tiến độ minh bạch cho cả học viên lẫn phụ huynh.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#goi-hoc" className="btn btn-primary px-6 py-3">Xem gói học</a>
              <button className="btn btn-secondary px-6 py-3" onClick={() => setSelected(db.packages[0])}>Đăng ký học thử</button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: Users, t: 'Lớp nhỏ ≤ 12', d: 'Tương tác tối đa' },
              { icon: Award, t: 'Cam kết đầu ra', d: 'Học lại miễn phí' },
              { icon: Laptop, t: 'Học online/offline', d: 'Linh hoạt lịch học' },
              { icon: CheckCircle2, t: 'Báo cáo phụ huynh', d: 'Điểm danh & điểm số' },
            ].map(({ icon: Icon, t, d }) => (
              <div key={t} className="card p-5">
                <Icon className="h-7 w-7 text-blue-600" />
                <p className="mt-3 font-semibold text-slate-900">{t}</p>
                <p className="text-sm text-slate-500">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gói học */}
      <section id="goi-hoc" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16">
        <h2 className="text-center text-3xl font-bold text-slate-900">Khóa học & Gói học</h2>
        <p className="mt-2 text-center text-slate-500">Chọn gói phù hợp với mục tiêu của bạn</p>
        <div className="mt-10">
          <PackageCards packages={db.packages} onRegister={setSelected} />
        </div>
      </section>

      {/* Giảng viên */}
      <section id="giang-vien" className="scroll-mt-20 bg-slate-50 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-bold text-slate-900">Đội ngũ giảng viên</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {db.teachers.map((t) => (
              <div key={t.id} className="card flex items-center gap-4 p-5">
                <Avatar name={t.name} />
                <div>
                  <p className="font-semibold text-slate-900">{t.name}</p>
                  <p className="text-sm text-slate-500">{t.specialty}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Chân trang */}
      <footer id="lien-he" className="bg-slate-900 py-12 text-slate-300">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-3">
          <div>
            <p className="text-lg font-bold text-white">X-EduManage</p>
            <p className="mt-2 text-sm">Hệ thống quản lý đào tạo của Trung tâm Anh ngữ X (bản demo đồ án).</p>
          </div>
          <div className="space-y-2 text-sm">
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4" /> 123 Đường Cầu Giấy, Hà Nội</p>
            <p className="flex items-center gap-2"><Phone className="h-4 w-4" /> 024 3999 8888</p>
            <p className="flex items-center gap-2"><Mail className="h-4 w-4" /> tuvan@xedu.vn</p>
          </div>
          <p className="text-sm md:text-right">© 2026 Trung tâm Anh ngữ X</p>
        </div>
      </footer>

      {selected && <RegistrationForm pkg={selected} onClose={() => setSelected(null)} source="Website" />}
    </div>
  );
}
