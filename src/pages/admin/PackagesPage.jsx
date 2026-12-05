// ===== GÓI HỌC & TUYỂN SINH (Quản lý đào tạo) =====
// Tab 1: CRUD gói học. Tab 2: duyệt đăng ký mới (Mới đăng ký → Đã xác nhận → Đã xếp lớp).
import { useState } from 'react';
import { Plus, Pencil, Trash2, Package, CheckCircle2, School, XCircle, Mail, UserPlus } from 'lucide-react';
import { PageHeader, Tabs, SearchInput, Modal, Field, StatusBadge, EmptyState, DemoBadge, Badge } from '../../components/ui';
import { useData } from '../../context/DataContext';
import { useUI } from '../../context/UIContext';
import { REG_STATUS } from '../../data/constants';
import { byId } from '../../services/selectors';
import { formatVND, matchSearch } from '../../utils/helpers';
import { fmtDate, fmtDateTime } from '../../utils/date';

export default function PackagesPage() {
  const { db } = useData();
  const [tab, setTab] = useState('packages');
  const newCount = db.registrations.filter((r) => r.status === 'Mới đăng ký').length;

  return (
    <div>
      <PageHeader title="Gói học & Tuyển sinh" subtitle="Quản lý gói học và duyệt đăng ký của học viên / phụ huynh" />
      <Tabs
        tabs={[
          { key: 'packages', label: 'Gói học' },
          { key: 'registrations', label: 'Danh sách đăng ký mới', count: newCount },
        ]}
        active={tab}
        onChange={setTab}
      />
      {tab === 'packages' ? <PackagesTab /> : <RegistrationsTab />}
    </div>
  );
}

/* ---------------- Tab gói học ---------------- */
function PackagesTab() {
  const { db, actions } = useData();
  const { toast, confirm } = useUI();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null); // null | {} (thêm mới) | package (sửa)
  const list = db.packages.filter((p) => matchSearch(search, p.name, p.level));

  const remove = async (p) => {
    const used = db.classes.some((c) => c.packageId === p.id);
    if (used) return toast.error('Không thể xóa: gói học đang có lớp sử dụng');
    if (await confirm({ title: 'Xóa gói học', message: `Bạn chắc chắn muốn xóa gói "${p.name}"?`, confirmText: 'Xóa', danger: true })) {
      actions.deletePackage(p.id);
      toast.success('Đã xóa gói học');
    }
  };

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput value={search} onChange={setSearch} placeholder="Tìm gói học..." />
        <button className="btn btn-primary" onClick={() => setEditing({})}><Plus className="h-4 w-4" /> Thêm gói học</button>
      </div>
      {list.length === 0 ? <EmptyState icon={Package} title="Không tìm thấy gói học" /> : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Tên gói</th><th>Trình độ</th><th>Số buổi</th><th>Học phí</th><th>Lịch khai giảng</th><th>Số lớp</th><th /></tr></thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id}>
                  <td>
                    <p className="font-semibold text-slate-800">{p.name}</p>
                    <p className="max-w-xs truncate text-xs text-slate-500">{p.description}</p>
                  </td>
                  <td className="whitespace-nowrap">{p.level}</td>
                  <td>{p.sessions}</td>
                  <td className="whitespace-nowrap font-medium">{formatVND(p.fee)}</td>
                  <td className="whitespace-nowrap">{(p.startDates || []).map(fmtDate).join(', ')}</td>
                  <td>{db.classes.filter((c) => c.packageId === p.id).length}</td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <button className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600" onClick={() => setEditing(p)} aria-label="Sửa"><Pencil className="h-4 w-4" /></button>
                      <button className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600" onClick={() => remove(p)} aria-label="Xóa"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && <PackageForm pkg={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

function PackageForm({ pkg, onClose }) {
  const { actions } = useData();
  const { toast } = useUI();
  const isNew = !pkg.id;
  const [form, setForm] = useState({
    name: pkg.name || '', level: pkg.level || '', sessions: pkg.sessions || 24, fee: pkg.fee || 5000000,
    description: pkg.description || '', startDates: pkg.startDates?.length ? pkg.startDates : [''],
  });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Vui lòng nhập tên gói');
    if (Number(form.sessions) <= 0 || Number(form.fee) < 0) return toast.error('Số buổi / học phí không hợp lệ');
    const data = { ...form, sessions: Number(form.sessions), fee: Number(form.fee), startDates: form.startDates.filter(Boolean).sort() };
    if (isNew) actions.addPackage(data);
    else actions.updatePackage(pkg.id, data);
    toast.success(isNew ? 'Đã thêm gói học' : 'Đã cập nhật gói học');
    onClose();
  };

  return (
    <Modal open onClose={onClose} title={isNew ? 'Thêm gói học' : 'Sửa gói học'}>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="Tên gói" required><input className="input" value={form.name} onChange={set('name')} /></Field>
        <Field label="Trình độ / mục tiêu"><input className="input" value={form.level} onChange={set('level')} placeholder="VD: 4.5 → 6.0" /></Field>
        <Field label="Số buổi" required><input type="number" min="1" className="input" value={form.sessions} onChange={set('sessions')} /></Field>
        <Field label="Học phí (VNĐ)" required><input type="number" min="0" step="100000" className="input" value={form.fee} onChange={set('fee')} /></Field>
        <Field label="Mô tả" className="sm:col-span-2"><textarea className="input" rows={2} value={form.description} onChange={set('description')} /></Field>
        <div className="sm:col-span-2">
          <span className="label">Lịch khai giảng</span>
          <div className="space-y-2">
            {form.startDates.map((d, i) => (
              <div key={i} className="flex gap-2">
                <input type="date" className="input" value={d} onChange={(e) => setForm({ ...form, startDates: form.startDates.map((x, k) => (k === i ? e.target.value : x)) })} />
                <button type="button" className="btn btn-secondary" onClick={() => setForm({ ...form, startDates: form.startDates.filter((_, k) => k !== i) })} aria-label="Xóa ngày"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setForm({ ...form, startDates: [...form.startDates, ''] })}><Plus className="h-3.5 w-3.5" /> Thêm ngày khai giảng</button>
          </div>
        </div>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Hủy</button>
          <button type="submit" className="btn btn-primary">{isNew ? 'Thêm' : 'Lưu thay đổi'}</button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------------- Tab đăng ký mới ---------------- */
function RegistrationsTab() {
  const { db, actions } = useData();
  const { toast, confirm } = useUI();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [assigning, setAssigning] = useState(null);

  const list = db.registrations.filter((r) => (!status || r.status === status) && matchSearch(search, r.name, r.phone, r.email));

  const confirmPaid = async (r) => {
    if (await confirm({ title: 'Xác nhận đăng ký', message: `Xác nhận "${r.name}" đã đóng học phí gói ${byId(db.packages, r.packageId)?.name}?`, confirmText: 'Xác nhận' })) {
      actions.updateRegistrationStatus(r.id, 'Đã xác nhận');
      toast.success('Đã xác nhận đăng ký / đóng học phí');
    }
  };
  const cancel = async (r) => {
    if (await confirm({ title: 'Hủy đăng ký', message: `Hủy đăng ký của "${r.name}"?`, confirmText: 'Hủy đăng ký', danger: true })) {
      actions.updateRegistrationStatus(r.id, 'Đã hủy');
      toast.success('Đã hủy đăng ký');
    }
  };

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <SearchInput value={search} onChange={setSearch} placeholder="Tìm theo tên, SĐT, email..." />
        <select className="input sm:w-48" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Tất cả trạng thái</option>
          {REG_STATUS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      {list.length === 0 ? <EmptyState icon={UserPlus} title="Không có đăng ký nào" /> : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Học viên</th><th>Gói học / Ca dự kiến</th><th>Liên hệ</th><th>Nguồn</th><th>Trạng thái</th><th className="text-right">Thao tác</th></tr></thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id}>
                  <td>
                    <p className="font-medium text-slate-800">{r.name}</p>
                    <p className="text-xs text-slate-500">NS: {fmtDate(r.dob)} · {fmtDateTime(r.createdAt)}</p>
                  </td>
                  <td>
                    <p className="font-medium">{byId(db.packages, r.packageId)?.name || '—'}</p>
                    <p className="text-xs text-slate-500">{r.preferredShift}</p>
                    {r.note && <p className="text-xs italic text-slate-400">“{r.note}”</p>}
                  </td>
                  <td className="whitespace-nowrap text-xs">
                    <p>{r.phone}</p><p className="text-slate-500">{r.email}</p>
                    {r.parentPhone && <p className="text-slate-500">PH: {r.parentPhone}</p>}
                  </td>
                  <td><Badge color={r.source === 'Website' ? 'slate' : 'violet'}>{r.source}</Badge></td>
                  <td>
                    <StatusBadge status={r.status} />
                    {r.classId && <p className="mt-1 text-xs text-slate-500">Lớp {byId(db.classes, r.classId)?.code}</p>}
                  </td>
                  <td>
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {r.status === 'Mới đăng ký' && (
                        <>
                          <button className="btn btn-primary btn-sm" onClick={() => confirmPaid(r)}><CheckCircle2 className="h-3.5 w-3.5" /> Xác nhận/Đóng phí</button>
                          <button className="btn btn-secondary btn-sm" onClick={() => cancel(r)}><XCircle className="h-3.5 w-3.5" /> Hủy</button>
                        </>
                      )}
                      {r.status === 'Đã xác nhận' && (
                        <button className="btn btn-success btn-sm" onClick={() => setAssigning(r)}><School className="h-3.5 w-3.5" /> Xếp lớp</button>
                      )}
                      {r.status !== 'Đã hủy' && (
                        <button className="btn btn-ghost btn-sm" onClick={() => toast.info(`Đã gửi email/SMS thông báo tới ${r.email} (giả lập)`)}>
                          <Mail className="h-3.5 w-3.5" /> Gửi TB <DemoBadge />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {assigning && <AssignClassModal reg={assigning} onClose={() => setAssigning(null)} />}
    </div>
  );
}

// Chọn lớp để xếp học viên đã xác nhận
function AssignClassModal({ reg, onClose }) {
  const { db, actions } = useData();
  const { toast } = useUI();
  // Ưu tiên các lớp cùng gói học
  const sorted = [...db.classes].sort((a, b) => (b.packageId === reg.packageId) - (a.packageId === reg.packageId));
  const [classId, setClassId] = useState(sorted[0]?.id || '');

  const submit = () => {
    const cls = byId(db.classes, classId);
    if (!cls) return toast.error('Vui lòng chọn lớp');
    if (cls.studentIds.length >= cls.maxSize) return toast.error('Lớp đã đủ sĩ số');
    const isNewAccount = !reg.studentId && !db.users.some((u) => u.email.toLowerCase() === reg.email.toLowerCase());
    actions.assignRegistrationToClass(reg.id, classId);
    toast.success(isNewAccount ? `Đã xếp lớp ${cls.code}. Tài khoản học viên: ${reg.email} / 123456` : `Đã xếp ${reg.name} vào lớp ${cls.code}`);
    onClose();
  };

  return (
    <Modal
      open onClose={onClose} title={`Xếp lớp cho ${reg.name}`} size="sm"
      footer={<><button className="btn btn-secondary" onClick={onClose}>Hủy</button><button className="btn btn-primary" onClick={submit}>Xếp lớp</button></>}
    >
      <p className="mb-3 text-sm text-slate-500">Gói đăng ký: <b>{byId(db.packages, reg.packageId)?.name}</b> · {reg.preferredShift}</p>
      <div className="space-y-2">
        {sorted.map((c) => {
          const full = c.studentIds.length >= c.maxSize;
          return (
            <label key={c.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 ${classId === c.id ? 'border-blue-500 bg-blue-50' : 'border-slate-200'} ${full ? 'opacity-50' : ''}`}>
              <input type="radio" name="class" checked={classId === c.id} onChange={() => setClassId(c.id)} disabled={full} className="accent-blue-600" />
              <div className="flex-1">
                <p className="text-sm font-medium">{c.code} · {c.name}</p>
                <p className="text-xs text-slate-500">{byId(db.packages, c.packageId)?.name} · GV {byId(db.teachers, c.teacherId)?.name} · Sĩ số {c.studentIds.length}/{c.maxSize}</p>
              </div>
              {c.packageId === reg.packageId && <Badge color="green">Đúng gói</Badge>}
            </label>
          );
        })}
      </div>
      {!reg.studentId && <p className="mt-3 rounded-lg bg-blue-50 p-3 text-xs text-blue-700">Hệ thống sẽ tự tạo hồ sơ học viên và tài khoản đăng nhập (mật khẩu mặc định 123456).</p>}
    </Modal>
  );
}
