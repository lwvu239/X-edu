// ===== FORM ĐĂNG KÝ GÓI HỌC =====
// Gửi xong => tạo bản ghi trong "Danh sách đăng ký mới" của Quản lý đào tạo
import { useState } from 'react';
import { Modal, Field } from './ui';
import { SHIFTS } from '../data/constants';
import { useData } from '../context/DataContext';
import { useUI } from '../context/UIContext';
import { formatVND } from '../utils/helpers';

/**
 * props: pkg (gói được chọn), initial (dữ liệu điền sẵn), source ('Website' | 'Học viên' | 'Phụ huynh'),
 *        studentId (nếu đăng ký cho học viên đã có tài khoản)
 */
export default function RegistrationForm({ pkg, onClose, initial = {}, source = 'Website', studentId = null }) {
  const { db, actions } = useData();
  const { toast } = useUI();
  const [form, setForm] = useState({
    name: '', dob: '', phone: '', email: '', preferredShift: SHIFTS[0], parentPhone: '', note: '',
    packageId: pkg?.id || db.packages[0]?.id, ...initial,
  });
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  // Kiểm tra dữ liệu nhập
  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Vui lòng nhập họ tên';
    if (!form.dob) e.dob = 'Vui lòng chọn ngày sinh';
    if (!/^[0-9\s]{9,13}$/.test(form.phone.trim())) e.phone = 'Số điện thoại không hợp lệ';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = 'Email không hợp lệ';
    if (form.parentPhone && !/^[0-9\s]{9,13}$/.test(form.parentPhone.trim())) e.parentPhone = 'Số điện thoại không hợp lệ';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    actions.createRegistration({ ...form, source, studentId });
    toast.success('Đăng ký thành công! Trung tâm sẽ liên hệ xác nhận trong 24h.');
    onClose();
  };

  const selected = db.packages.find((p) => p.id === form.packageId);
  const err = (k) => errors[k] && <span className="mt-1 block text-xs text-red-600">{errors[k]}</span>;

  return (
    <Modal open onClose={onClose} title="Đăng ký gói học">
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
        <Field label="Gói học" required className="sm:col-span-2">
          <select className="input" value={form.packageId} onChange={set('packageId')}>
            {db.packages.map((p) => (
              <option key={p.id} value={p.id}>{p.name} – {formatVND(p.fee)}</option>
            ))}
          </select>
          {selected && <span className="mt-1 block text-xs text-slate-500">{selected.sessions} buổi · {selected.level}</span>}
        </Field>
        <Field label="Họ và tên học viên" required>
          <input className="input" value={form.name} onChange={set('name')} placeholder="Nguyễn Văn A" />
          {err('name')}
        </Field>
        <Field label="Ngày sinh" required>
          <input type="date" className="input" value={form.dob} onChange={set('dob')} />
          {err('dob')}
        </Field>
        <Field label="Số điện thoại" required>
          <input className="input" value={form.phone} onChange={set('phone')} placeholder="09xx xxx xxx" />
          {err('phone')}
        </Field>
        <Field label="Email" required>
          <input type="email" className="input" value={form.email} onChange={set('email')} placeholder="email@gmail.com" />
          {err('email')}
        </Field>
        <Field label="Ca học dự kiến" required>
          <select className="input" value={form.preferredShift} onChange={set('preferredShift')}>
            {SHIFTS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="SĐT phụ huynh" hint="Bắt buộc với học viên dưới 18 tuổi">
          <input className="input" value={form.parentPhone} onChange={set('parentPhone')} placeholder="09xx xxx xxx" />
          {err('parentPhone')}
        </Field>
        <Field label="Ghi chú" className="sm:col-span-2">
          <textarea className="input" rows={2} value={form.note} onChange={set('note')} placeholder="Mục tiêu học, trình độ hiện tại..." />
        </Field>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Hủy</button>
          <button type="submit" className="btn btn-primary">Gửi đăng ký</button>
        </div>
      </form>
    </Modal>
  );
}
