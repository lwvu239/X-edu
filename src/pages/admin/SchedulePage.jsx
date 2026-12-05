// ===== THỜI KHÓA BIỂU (Quản lý đào tạo) =====
// Xem lưới theo tuần, thêm/sửa/xóa ca học, thêm lịch học bù, cảnh báo đỏ khi trùng GV/phòng/giờ.
import { useMemo, useState } from 'react';
import { Plus, AlertTriangle, Trash2 } from 'lucide-react';
import { PageHeader, Modal, Field } from '../../components/ui';
import WeekSchedule from '../../components/WeekSchedule';
import { useData } from '../../context/DataContext';
import { useUI } from '../../context/UIContext';
import { ROOMS } from '../../data/constants';
import { findConflicts, checkSessionConflict } from '../../services/scheduleService';
import { byId } from '../../services/selectors';
import { fmtDate, startOfWeek, today } from '../../utils/date';

export default function SchedulePage() {
  const { db } = useData();
  const [classFilter, setClassFilter] = useState('');
  const [teacherFilter, setTeacherFilter] = useState('');
  const [editing, setEditing] = useState(null);

  // Tính xung đột trên TOÀN BỘ lịch (không phụ thuộc bộ lọc)
  const conflicts = useMemo(() => findConflicts(db.sessions, db.classes), [db.sessions, db.classes]);
  const conflictList = db.sessions.filter((s) => conflicts[s.id] && s.date >= startOfWeek(today())).sort((a, b) => a.date.localeCompare(b.date));

  const sessions = db.sessions.filter((s) => {
    const cls = byId(db.classes, s.classId);
    return (!classFilter || s.classId === classFilter) && (!teacherFilter || cls?.teacherId === teacherFilter);
  });

  return (
    <div>
      <PageHeader
        title="Thời khóa biểu"
        subtitle="Bấm vào một ca để chỉnh sửa. Ca bị trùng giảng viên/phòng hiển thị màu đỏ."
        actions={
          <>
            <button className="btn btn-secondary" onClick={() => setEditing({ type: 'Học bù' })}><Plus className="h-4 w-4" /> Thêm lịch học bù</button>
            <button className="btn btn-primary" onClick={() => setEditing({ type: 'Thường' })}><Plus className="h-4 w-4" /> Thêm ca học</button>
          </>
        }
      />

      {conflictList.length > 0 && (
        <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4">
          <p className="flex items-center gap-2 font-semibold text-red-700"><AlertTriangle className="h-5 w-5" /> Phát hiện {conflictList.length} ca học bị xung đột lịch</p>
          <ul className="mt-2 space-y-1 text-sm text-red-700">
            {conflictList.map((s) => (
              <li key={s.id}>
                • {fmtDate(s.date)} {s.start}-{s.end} · Lớp {byId(db.classes, s.classId)?.code} · Phòng {s.room}: <b>{conflicts[s.id].join(', ')}</b>{' '}
                <button className="underline" onClick={() => setEditing(s)}>Sửa</button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <WeekSchedule
        sessions={sessions}
        db={db}
        conflicts={conflicts}
        onSessionClick={setEditing}
        toolbar={
          <div className="flex flex-col gap-2 sm:flex-row">
            <select className="input py-1.5 sm:w-44" value={classFilter} onChange={(e) => setClassFilter(e.target.value)} aria-label="Lọc lớp">
              <option value="">Tất cả lớp</option>
              {db.classes.map((c) => <option key={c.id} value={c.id}>{c.code}</option>)}
            </select>
            <select className="input py-1.5 sm:w-48" value={teacherFilter} onChange={(e) => setTeacherFilter(e.target.value)} aria-label="Lọc giảng viên">
              <option value="">Tất cả giảng viên</option>
              {db.teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
        }
      />

      {editing && <SessionForm session={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

// Form thêm / sửa ca học, kiểm tra xung đột ngay khi nhập
function SessionForm({ session, onClose }) {
  const { db, actions } = useData();
  const { toast, confirm } = useUI();
  const isNew = !session.id;
  const firstClass = db.classes[0];
  const [form, setForm] = useState({
    classId: session.classId || firstClass?.id || '',
    date: session.date || today(),
    start: session.start || '18:00',
    end: session.end || '19:30',
    room: session.room || firstClass?.room || ROOMS[0],
    onlineLink: session.onlineLink ?? firstClass?.onlineLink ?? '',
    type: session.type || 'Thường',
    note: session.note || '',
  });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  // Đổi lớp => tự điền phòng & link mặc định của lớp
  const changeClass = (e) => {
    const c = byId(db.classes, e.target.value);
    setForm({ ...form, classId: c.id, room: c.room, onlineLink: c.onlineLink || '' });
  };

  const conflict = checkSessionConflict(db.sessions, db.classes, { ...form, id: session.id });
  const teacher = byId(db.teachers, byId(db.classes, form.classId)?.teacherId);

  const submit = (e) => {
    e.preventDefault();
    if (!form.classId) return toast.error('Vui lòng chọn lớp');
    if (form.start >= form.end) return toast.error('Giờ kết thúc phải sau giờ bắt đầu');
    if (isNew) actions.addSession(form);
    else actions.updateSession(session.id, form);
    if (conflict.length) toast.error(`Đã lưu nhưng ca học đang bị ${conflict.join(', ').toLowerCase()}`);
    else toast.success(isNew ? 'Đã thêm ca học' : 'Đã cập nhật ca học');
    onClose();
  };

  const remove = async () => {
    if (await confirm({ title: 'Xóa ca học', message: `Xóa ca ${form.start}-${form.end} ngày ${fmtDate(form.date)}?`, confirmText: 'Xóa', danger: true })) {
      actions.deleteSession(session.id);
      toast.success('Đã xóa ca học');
      onClose();
    }
  };

  return (
    <Modal open onClose={onClose} title={isNew ? (form.type === 'Học bù' ? 'Thêm lịch học bù' : 'Thêm ca học') : 'Sửa ca học'}>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="Lớp" required>
          <select className="input" value={form.classId} onChange={changeClass}>
            {db.classes.map((c) => <option key={c.id} value={c.id}>{c.code} · {c.name}</option>)}
          </select>
          {teacher && <span className="mt-1 block text-xs text-slate-500">Giảng viên: {teacher.name}</span>}
        </Field>
        <Field label="Loại ca">
          <select className="input" value={form.type} onChange={set('type')}>
            <option>Thường</option>
            <option>Học bù</option>
          </select>
        </Field>
        <Field label="Ngày" required><input type="date" className="input" value={form.date} onChange={set('date')} /></Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Bắt đầu" required><input type="time" className="input" value={form.start} onChange={set('start')} /></Field>
          <Field label="Kết thúc" required><input type="time" className="input" value={form.end} onChange={set('end')} /></Field>
        </div>
        <Field label="Phòng học">
          <select className="input" value={form.room} onChange={set('room')}>
            {ROOMS.map((r) => <option key={r}>{r}</option>)}
          </select>
        </Field>
        <Field label="Link học online (Zoom/Meet)"><input className="input" value={form.onlineLink} onChange={set('onlineLink')} placeholder="https://..." /></Field>
        <Field label="Ghi chú" className="sm:col-span-2"><input className="input" value={form.note} onChange={set('note')} placeholder="VD: Bù buổi nghỉ lễ" /></Field>

        {conflict.length > 0 && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 sm:col-span-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>Cảnh báo xung đột: <b>{conflict.join(', ')}</b> với một ca khác trong cùng khung giờ. Hãy đổi giờ hoặc phòng.</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 sm:col-span-2">
          {!isNew ? <button type="button" className="btn btn-ghost text-red-600" onClick={remove}><Trash2 className="h-4 w-4" /> Xóa ca</button> : <span />}
          <div className="flex gap-2">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Hủy</button>
            <button type="submit" className="btn btn-primary">{isNew ? 'Thêm' : 'Lưu'}</button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
