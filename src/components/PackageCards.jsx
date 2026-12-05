// ===== DANH SÁCH GÓI HỌC DẠNG THẺ (trang chủ, học viên, phụ huynh) =====
import { CalendarDays, BookOpen, Target } from 'lucide-react';
import { formatVND } from '../utils/helpers';
import { fmtDate } from '../utils/date';

export default function PackageCards({ packages, onRegister }) {
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {packages.map((p, i) => (
        <div key={p.id} className={`card flex flex-col p-6 ${i === 1 ? 'ring-2 ring-blue-600' : ''}`}>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg font-bold text-slate-900">{p.name}</h3>
            {i === 1 && <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-semibold text-white">Phổ biến</span>}
          </div>
          <p className="mt-2 text-sm text-slate-500">{p.description}</p>
          <p className="mt-4 text-2xl font-extrabold text-blue-700">{formatVND(p.fee)}</p>
          <ul className="mt-4 space-y-2 text-sm text-slate-600">
            <li className="flex items-center gap-2"><Target className="h-4 w-4 text-blue-500" /> Trình độ: {p.level}</li>
            <li className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-blue-500" /> {p.sessions} buổi học</li>
            <li className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-blue-500" /> Khai giảng: {(p.startDates || []).map(fmtDate).join(', ') || 'Đang cập nhật'}</li>
          </ul>
          {onRegister && (
            <button className="btn btn-primary mt-6 w-full" onClick={() => onRegister(p)}>Đăng ký ngay</button>
          )}
        </div>
      ))}
    </div>
  );
}
