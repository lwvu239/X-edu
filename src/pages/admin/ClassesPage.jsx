// ===== HỌC VIÊN & LỚP HỌC (Quản lý đào tạo) =====
// Tab 1: tạo/sửa/xóa lớp, gán giảng viên, thêm học viên vào lớp. Tab 2: danh sách & hồ sơ học viên.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Users, Eye, UserPlus, UserMinus, School, MapPin, Video } from 'lucide-react';
import { PageHeader, Tabs, SearchInput, Modal, Field, StatusBadge, EmptyState, Avatar, ProgressBar, Badge } from '../../components/ui';
import { useData } from '../../context/DataContext';
import { useUI } from '../../context/UIContext';
import { CLASS_COLOR_KEYS, ROOMS, STUDENT_STATUS } from '../../data/constants';
import { attendanceRate, byId, classesOfStudent, studentAttendance, studentAvgScore, publishedScores } from '../../services/selectors';
import { matchSearch } from '../../utils/helpers';
import { fmtDate, today } from '../../utils/date';

export default function ClassesPage() {
  const [tab, setTab] = useState('classes');
  return (
    <div>
      <PageHeader title="Học viên & Lớp học" subtitle="Tạo lớp, phân công giảng viên, xếp học viên và quản lý hồ sơ" />
      <Tabs tabs={[{ key: 'classes', label: 'Lớp học' }, { key: 'students', label: 'Học viên' }]} active={tab} onChange={setTab} />
      {tab === 'classes' ? <ClassesTab /> : <StudentsTab />}
    </div>
  );
}

/* ---------------- Tab lớp học ---------------- */
function ClassesTab() {
  const { db, actions } = useData();
  const { toast, confirm } = useUI();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [managing, setManaging] = useState(null);
  const list = db.classes.filter((c) => matchSearch(search, c.code, c.name, byId(db.teachers, c.teacherId)?.name));

  const remove = async (c) => {
    const ok = await confirm({ title: 'Xóa lớp học', message: `Xóa lớp ${c.code} và toàn bộ ca học trong thời khóa biểu của lớp?`, confirmText: 'Xóa lớp', danger: true });
    if (ok) {
      actions.deleteClass(c.id);
      toast.success(`Đã xóa lớp ${c.code}`);
    }
  };

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput value={search} onChange={setSearch} placeholder="Tìm lớp, giảng viên..." />
        <button className="btn btn-primary" onClick={() => setEditing({})}><Plus className="h-4 w-4" /> Tạo lớp mới</button>
      </div>
      {list.length === 0 ? <div className="card"><EmptyState icon={School} title="Không tìm thấy lớp học" /></div> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((c) => {
            const teacher = byId(db.teachers, c.teacherId);
            return (
              <div key={c.id} className="card flex flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge color="blue">{c.code}</Badge>
                    <h3 className="mt-2 font-semibold text-slate-900">{c.name}</h3>
                    <p className="text-sm text-slate-500">{byId(db.packages, c.packageId)?.name}</p>
                  </div>
                  <div className="flex">
                    <button className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600" onClick={() => setEditing(c)} aria-label="Sửa"><Pencil className="h-4 w-4" /></button>
                    <button className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600" onClick={() => remove(c)} aria-label="Xóa"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                <div className="mt-4 space-y-1.5 text-sm text-slate-600">
                  <p className="flex items-center gap-2"><Users className="h-4 w-4 text-slate-400" /> GV: {teacher?.name || <span className="text-red-600">Chưa phân công</span>}</p>
                  <p className="flex items-center gap-2">{c.room === 'Online' ? <Video className="h-4 w-4 text-slate-400" /> : <MapPin className="h-4 w-4 text-slate-400" />} {c.room === 'Online' ? 'Học online' : `Phòng ${c.room}`}</p>
                </div>
                <div className="mt-4">
                  <div className="mb-1 flex justify-between text-xs text-slate-500"><span>Sĩ số</span><span>{c.studentIds.length}/{c.maxSize}</span></div>
                  <ProgressBar value={(c.studentIds.length / c.maxSize) * 100} />
                </div>
                <div className="mt-5 flex gap-2">
                  <button className="btn btn-secondary btn-sm flex-1" onClick={() => setManaging(c.id)}><UserPlus className="h-3.5 w-3.5" /> Học viên</button>
                  <Link to={`/admin/classes/${c.id}`} className="btn btn-secondary btn-sm flex-1"><Eye className="h-3.5 w-3.5" /> Chi tiết</Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {editing && <ClassForm cls={editing} onClose={() => setEditing(null)} />}
      {managing && <ManageStudentsModal classId={managing} onClose={() => setManaging(null)} />}
    </div>
  );
}

function ClassForm({ cls, onClose }) {
  const { db, actions } = useData();
  const { toast } = useUI();
  const isNew = !cls.id;
  const [form, setForm] = useState({
    code: cls.code || '', name: cls.name || '', packageId: cls.packageId || db.packages[0]?.id || '',
    teacherId: cls.teacherId || db.teachers[0]?.id || '', room: cls.room || ROOMS[0], onlineLink: cls.onlineLink || '',
    maxSize: cls.maxSize || 12, startDate: cls.startDate || today(),
    color: cls.color || CLASS_COLOR_KEYS[db.classes.length % CLASS_COLOR_KEYS.length],
  });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (!form.code.trim() || !form.name.trim()) return toast.error('Vui lòng nhập mã lớp và tên lớp');
    if (db.classes.some((c) => c.code.toLowerCase() === form.code.trim().toLowerCase() && c.id !== cls.id)) return toast.error('Mã lớp đã tồn tại');
    if (!isNew && Number(form.maxSize) < cls.studentIds.length) return toast.error('Sĩ số tối đa nhỏ hơn số học viên hiện có');
    const data = { ...form, code: form.code.trim(), name: form.name.trim(), maxSize: Number(form.maxSize) };
    if (isNew) actions.createClass(data);
    else actions.updateClass(cls.id, data);
    toast.success(isNew ? `Đã tạo lớp ${data.code}` : 'Đã cập nhật lớp học');
    onClose();
  };

  return (
    <Modal open onClose={onClose} title={isNew ? 'Tạo lớp mới' : `Sửa lớp ${cls.code}`}>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="Mã lớp" required><input className="input" value={form.code} onChange={set('code')} placeholder="VD: II-02" /></Field>
        <Field label="Tên lớp" required><input className="input" value={form.name} onChange={set('name')} /></Field>
        <Field label="Gói học" required>
          <select className="input" value={form.packageId} onChange={set('packageId')}>
            {db.packages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </Field>
        <Field label="Giảng viên phụ trách" required>
          <select className="input" value={form.teacherId} onChange={set('teacherId')}>
            {db.teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </Field>
        <Field label="Phòng học mặc định">
          <select className="input" value={form.room} onChange={set('room')}>
            {ROOMS.map((r) => <option key={r}>{r}</option>)}
          </select>
        </Field>
        <Field label="Sĩ số tối đa"><input type="number" min="1" className="input" value={form.maxSize} onChange={set('maxSize')} /></Field>
        <Field label="Ngày bắt đầu"><input type="date" className="input" value={form.startDate} onChange={set('startDate')} /></Field>
        <Field label="Link học online"><input className="input" value={form.onlineLink} onChange={set('onlineLink')} placeholder="https://..." /></Field>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Hủy</button>
          <button type="submit" className="btn btn-primary">{isNew ? 'Tạo lớp' : 'Lưu thay đổi'}</button>
        </div>
      </form>
    </Modal>
  );
}

// Thêm / bớt học viên trong lớp
function ManageStudentsModal({ classId, onClose }) {
  const { db, actions } = useData();
  const { toast, confirm } = useUI();
  const [search, setSearch] = useState('');
  const cls = byId(db.classes, classId);
  if (!cls) return null;
  const inClass = cls.studentIds.map((id) => byId(db.students, id)).filter(Boolean);
  // Học viên có thể thêm: chưa ở lớp này và không ở trạng thái "Hoàn thành"
  const candidates = db.students.filter((s) => !cls.studentIds.includes(s.id) && s.status !== 'Hoàn thành' && matchSearch(search, s.name, s.phone));
  const full = inClass.length >= cls.maxSize;

  const add = (s) => {
    if (full) return toast.error('Lớp đã đủ sĩ số');
    actions.addStudentToClass(cls.id, s.id);
    toast.success(`Đã thêm ${s.name} vào lớp ${cls.code}`);
  };
  const removeSt = async (s) => {
    if (await confirm({ title: 'Xóa khỏi lớp', message: `Xóa ${s.name} khỏi lớp ${cls.code}?`, confirmText: 'Xóa', danger: true })) {
      actions.removeStudentFromClass(cls.id, s.id);
      toast.success('Đã xóa học viên khỏi lớp');
    }
  };

  return (
    <Modal open onClose={onClose} title={`Học viên lớp ${cls.code} (${inClass.length}/${cls.maxSize})`} size="lg">
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <h4 className="mb-2 text-sm font-semibold text-slate-700">Trong lớp</h4>
          {inClass.length === 0 ? <EmptyState title="Chưa có học viên" /> : (
            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-100">
              {inClass.map((s) => (
                <li key={s.id} className="flex items-center gap-3 p-3">
                  <Avatar name={s.name} size="sm" />
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{s.name}</p><p className="text-xs text-slate-500">{s.phone}</p></div>
                  <button className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600" onClick={() => removeSt(s)} aria-label="Xóa khỏi lớp"><UserMinus className="h-4 w-4" /></button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h4 className="mb-2 text-sm font-semibold text-slate-700">Thêm học viên đã duyệt</h4>
          <SearchInput value={search} onChange={setSearch} placeholder="Tìm học viên..." />
          <ul className="mt-2 max-h-80 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-100">
            {candidates.length === 0 && <li className="p-4 text-center text-sm text-slate-500">Không có học viên phù hợp</li>}
            {candidates.map((s) => (
              <li key={s.id} className="flex items-center gap-3 p-3">
                <Avatar name={s.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{s.name}</p>
                  <p className="text-xs text-slate-500">{classesOfStudent(db, s.id).map((c) => c.code).join(', ') || 'Chưa có lớp'} · {s.status}</p>
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => add(s)} disabled={full}><Plus className="h-3.5 w-3.5" /> Thêm</button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Modal>
  );
}

/* ---------------- Tab học viên ---------------- */
function StudentsTab() {
  const { db, actions } = useData();
  const { toast } = useUI();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [classId, setClassId] = useState('');
  const [viewing, setViewing] = useState(null);

  const list = db.students.filter(
    (s) => (!status || s.status === status) && (!classId || byId(db.classes, classId)?.studentIds.includes(s.id)) && matchSearch(search, s.name, s.phone, s.email),
  );

  const changeStatus = (s, value) => {
    actions.updateStudent(s.id, { status: value });
    toast.success(`Đã cập nhật trạng thái ${s.name}: ${value}`);
  };

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
        <SearchInput value={search} onChange={setSearch} placeholder="Tìm tên, SĐT, email..." />
        <select className="input lg:w-44" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Mọi trạng thái</option>
          {STUDENT_STATUS.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="input lg:w-52" value={classId} onChange={(e) => setClassId(e.target.value)}>
          <option value="">Mọi lớp</option>
          {db.classes.map((c) => <option key={c.id} value={c.id}>{c.code} · {c.name}</option>)}
        </select>
        <span className="text-sm text-slate-500 lg:ml-auto">{list.length} học viên</span>
      </div>
      {list.length === 0 ? <EmptyState icon={Users} title="Không tìm thấy học viên" /> : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Học viên</th><th>Ngày sinh</th><th>Điện thoại</th><th>Lớp</th><th>Trạng thái</th><th /></tr></thead>
            <tbody>
              {list.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div className="flex items-center gap-3"><Avatar name={s.name} size="sm" /><div><p className="font-medium">{s.name}</p><p className="text-xs text-slate-500">{s.email}</p></div></div>
                  </td>
                  <td className="whitespace-nowrap">{fmtDate(s.dob)}</td>
                  <td className="whitespace-nowrap">{s.phone}</td>
                  <td className="whitespace-nowrap">{classesOfStudent(db, s.id).map((c) => c.code).join(', ') || '—'}</td>
                  <td>
                    <select className="input w-36 py-1.5 text-xs" value={s.status} onChange={(e) => changeStatus(s, e.target.value)} aria-label="Trạng thái">
                      {STUDENT_STATUS.map((x) => <option key={x}>{x}</option>)}
                    </select>
                  </td>
                  <td><button className="btn btn-secondary btn-sm" onClick={() => setViewing(s.id)}>Hồ sơ</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {viewing && <StudentProfileModal studentId={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}

// Hồ sơ học viên: thông tin cá nhân, phụ huynh, lớp, chuyên cần, điểm
function StudentProfileModal({ studentId, onClose }) {
  const { db } = useData();
  const s = byId(db.students, studentId);
  const parent = s.parentId ? byId(db.parents, s.parentId) : null;
  const rate = attendanceRate(studentAttendance(db, s.id));
  const scores = publishedScores(db, s.id);

  return (
    <Modal open onClose={onClose} title="Hồ sơ học viên" size="lg">
      <div className="flex items-center gap-4">
        <Avatar name={s.name} />
        <div>
          <p className="text-lg font-semibold text-slate-900">{s.name}</p>
          <div className="mt-1 flex flex-wrap gap-2"><StatusBadge status={s.status} /><span className="text-xs text-slate-500">Mã HV: {s.id} · Nhập học {fmtDate(s.joinedAt)}</span></div>
        </div>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl bg-slate-50 p-4 text-sm">
          <p className="mb-2 font-semibold text-slate-700">Thông tin cá nhân</p>
          <p>Ngày sinh: {fmtDate(s.dob)} {s.gender && `· ${s.gender}`}</p>
          <p>Điện thoại: {s.phone}</p>
          <p>Email: {s.email}</p>
          <p>Lớp: {classesOfStudent(db, s.id).map((c) => `${c.code} (${c.name})`).join(', ') || 'Chưa xếp lớp'}</p>
        </div>
        <div className="rounded-xl bg-slate-50 p-4 text-sm">
          <p className="mb-2 font-semibold text-slate-700">Thông tin phụ huynh</p>
          {parent ? (
            <>
              <p>{parent.relation}: {parent.name}</p>
              <p>Điện thoại: {parent.phone}</p>
              <p>Email: {parent.email}</p>
            </>
          ) : s.parentPhone ? <p>SĐT phụ huynh: {s.parentPhone} (chưa có tài khoản)</p> : <p className="text-slate-500">Học viên trên 18 tuổi / không liên kết phụ huynh</p>}
        </div>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3 text-center">
        <div className="rounded-xl border border-slate-100 p-3"><p className="text-xs text-slate-500">Chuyên cần</p><p className="text-xl font-bold text-emerald-600">{rate !== null ? `${rate}%` : '—'}</p></div>
        <div className="rounded-xl border border-slate-100 p-3"><p className="text-xs text-slate-500">Điểm TB</p><p className="text-xl font-bold text-blue-600">{studentAvgScore(db, s.id) ?? '—'}</p></div>
        <div className="rounded-xl border border-slate-100 p-3"><p className="text-xs text-slate-500">Bài đã chấm</p><p className="text-xl font-bold text-slate-800">{scores.length}</p></div>
      </div>
      {scores.length > 0 && (
        <ul className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-100 text-sm">
          {scores.map((x) => (
            <li key={x.id} className="flex justify-between gap-3 p-3"><span className="text-slate-600">{x.assignment.title}</span><b className="text-blue-700">{x.score}</b></li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
