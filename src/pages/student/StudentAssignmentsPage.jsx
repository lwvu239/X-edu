// ===== BÀI TẬP & KIỂM TRA (Học viên) =====
// Tải tài liệu, nộp bài tập (upload giả lập), vào làm bài test online.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, FileText, Presentation, Link2, Upload, PlayCircle, Mic, Timer, ClipboardList, CheckCircle2 } from 'lucide-react';
import { PageHeader, Tabs, Badge, EmptyState, Modal, Field, DemoBadge } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useUI } from '../../context/UIContext';
import { assignmentStatus, byId, classesOfStudent } from '../../services/selectors';
import { fmtDateTime, nowISO } from '../../utils/date';

const ICON = { Slide: Presentation, PDF: FileText, Link: Link2 };

export default function StudentAssignmentsPage() {
  const { user } = useAuth();
  const { db } = useData();
  const { toast } = useUI();
  const [tab, setTab] = useState('todo');
  const [submitting, setSubmitting] = useState(null);

  const classIds = classesOfStudent(db, user.refId).map((c) => c.id);
  const materials = db.materials.filter((m) => classIds.includes(m.classId));
  const all = db.assignments
    .filter((a) => classIds.includes(a.classId))
    .map((a) => ({ a, ...assignmentStatus(db, a, user.refId) }))
    .sort((x, y) => x.a.deadline.localeCompare(y.a.deadline));
  const groups = {
    todo: all.filter((x) => !x.sub),
    done: all.filter((x) => x.sub),
  };

  return (
    <div>
      <PageHeader title="Bài tập & Kiểm tra" subtitle="Tải tài liệu, nộp bài tập và làm bài test online" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Tabs
            tabs={[{ key: 'todo', label: 'Cần làm', count: groups.todo.length }, { key: 'done', label: 'Đã nộp' }]}
            active={tab}
            onChange={setTab}
          />
          {groups[tab].length === 0 ? (
            <div className="card"><EmptyState icon={ClipboardList} title={tab === 'todo' ? 'Không còn bài cần làm' : 'Chưa nộp bài nào'} /></div>
          ) : (
            <div className="space-y-3">
              {groups[tab].map(({ a, sub, label, color }) => (
                <div key={a.id} className="card p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge color={a.type === 'Bài test' ? 'violet' : 'blue'}>{a.type}</Badge>
                        <Badge color={color}>{label}</Badge>
                        <span className="text-xs text-slate-500">{byId(db.classes, a.classId)?.code}</span>
                      </div>
                      <p className="mt-2 font-semibold text-slate-900">{a.title}</p>
                      <p className="mt-1 text-sm text-slate-500">{a.description}</p>
                      <p className="mt-2 flex flex-wrap gap-x-4 text-xs text-slate-500">
                        <span>Hạn nộp: <b className="text-slate-700">{fmtDateTime(a.deadline)}</b></span>
                        {a.duration && <span className="inline-flex items-center gap-1"><Timer className="h-3 w-3" /> {a.duration} phút · {a.questions.length} câu</span>}
                        {sub && <span>Đã nộp lúc {fmtDateTime(sub.submittedAt)}</span>}
                      </p>
                      {sub?.files.length > 0 && <p className="mt-1 text-xs text-slate-600">File: {sub.files.map((f) => f.name).join(', ')}</p>}
                    </div>
                    <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
                      {sub?.published && sub.score !== null && (
                        <div className="text-right"><p className="text-xs text-slate-500">Điểm</p><p className="text-2xl font-bold text-blue-700">{sub.score}</p></div>
                      )}
                      {sub && !sub.published && <span className="text-xs text-slate-500">Đang chờ chấm</span>}
                      {a.type === 'Bài test' ? (
                        <Link to={`/student/tests/${a.id}`} className={`btn ${sub ? 'btn-secondary' : 'btn-primary'}`}>
                          {sub ? <><CheckCircle2 className="h-4 w-4" /> Xem kết quả</> : <><PlayCircle className="h-4 w-4" /> Làm bài</>}
                        </Link>
                      ) : (
                        (!sub || sub.score === null) && (
                          <button className={`btn ${sub ? 'btn-secondary' : 'btn-primary'}`} onClick={() => setSubmitting(a)}>
                            <Upload className="h-4 w-4" /> {sub ? 'Nộp lại' : 'Nộp bài'}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                  {sub?.published && sub.comment && <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800"><b>Nhận xét:</b> {sub.comment}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tài liệu học tập */}
        <div className="card h-fit p-5">
          <h3 className="font-semibold text-slate-900">Tài liệu học tập</h3>
          {materials.length === 0 ? <EmptyState title="Chưa có tài liệu" /> : (
            <ul className="mt-3 divide-y divide-slate-100">
              {materials.map((m) => {
                const Icon = ICON[m.type] || FileText;
                return (
                  <li key={m.id} className="flex items-center gap-3 py-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600"><Icon className="h-4 w-4" /></div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-800">{m.title}</p>
                      <p className="text-xs text-slate-500">{byId(db.classes, m.classId)?.code} · {m.type}</p>
                    </div>
                    {m.type === 'Link' ? (
                      <a href={m.url} target="_blank" rel="noreferrer" className="rounded-lg p-2 text-blue-600 hover:bg-blue-50" aria-label="Mở link"><Link2 className="h-4 w-4" /></a>
                    ) : (
                      <button className="rounded-lg p-2 text-blue-600 hover:bg-blue-50" onClick={() => toast.info(`Đang tải "${m.url}" (giả lập)`)} aria-label="Tải xuống"><Download className="h-4 w-4" /></button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
      {submitting && <SubmitModal assignment={submitting} onClose={() => setSubmitting(null)} />}
    </div>
  );
}

// Loại file được phép nộp
const FILE_KINDS = {
  word: { label: 'Word', accept: '.doc,.docx' },
  pdf: { label: 'PDF', accept: '.pdf' },
  image: { label: 'Ảnh', accept: 'image/*' },
  audio: { label: 'Ghi âm Speaking', accept: 'audio/*' },
};

function SubmitModal({ assignment, onClose }) {
  const { user, profile } = useAuth();
  const { actions } = useData();
  const { toast } = useUI();
  const [kind, setKind] = useState(/ghi âm|speaking/i.test(assignment.title) ? 'audio' : 'word');
  const [file, setFile] = useState(null);
  const [note, setNote] = useState('');
  const late = nowISO() > assignment.deadline;

  // Giả lập ghi âm trực tiếp: tạo một tên file ghi âm
  const fakeRecord = () => {
    const name = `${(profile?.name || 'hocvien').split(' ').pop()}_GhiAm_${Date.now().toString().slice(-5)}.webm`;
    setFile({ name, type: 'WEBM' });
    toast.info('Đã tạo bản ghi âm mẫu (giả lập)');
  };

  const submit = () => {
    if (!file) return toast.error('Vui lòng chọn file bài làm');
    actions.submitAssignment({ assignmentId: assignment.id, studentId: user.refId, files: [file], note: note.trim() });
    toast.success(late ? 'Đã nộp bài (trễ hạn)' : 'Nộp bài thành công!');
    onClose();
  };

  return (
    <Modal
      open onClose={onClose} title={`Nộp bài: ${assignment.title}`}
      footer={<><button className="btn btn-secondary" onClick={onClose}>Hủy</button><button className="btn btn-primary" onClick={submit} disabled={!file}><Upload className="h-4 w-4" /> Nộp bài</button></>}
    >
      {late && <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">Đã quá hạn nộp ({fmtDateTime(assignment.deadline)}). Bài sẽ được ghi nhận là nộp muộn.</p>}
      <div className="space-y-4">
        <div>
          <span className="label">Định dạng bài làm</span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {Object.entries(FILE_KINDS).map(([k, v]) => (
              <button key={k} type="button" onClick={() => { setKind(k); setFile(null); }} className={`rounded-xl border px-3 py-2 text-sm font-medium ${kind === k ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-600'}`}>
                {v.label}
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-xl border-2 border-dashed border-slate-200 p-6 text-center">
          <Upload className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 flex items-center justify-center gap-2 text-sm text-slate-600">Chọn file {FILE_KINDS[kind].label} từ máy <DemoBadge /></p>
          <p className="text-xs text-slate-400">File không được tải lên máy chủ thật, hệ thống chỉ lưu tên file</p>
          <input
            type="file"
            accept={FILE_KINDS[kind].accept}
            className="mx-auto mt-3 block text-xs text-slate-600 file:mr-2 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-blue-700"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) setFile({ name: f.name, type: f.name.split('.').pop().toUpperCase() });
            }}
          />
          {kind === 'audio' && (
            <button type="button" className="btn btn-secondary btn-sm mt-3" onClick={fakeRecord}><Mic className="h-3.5 w-3.5" /> Ghi âm trực tiếp</button>
          )}
          {file && <p className="mt-3 text-sm font-medium text-emerald-700">✓ {file.name}</p>}
        </div>
        <Field label="Lời nhắn cho giảng viên">
          <textarea className="input" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Không bắt buộc" />
        </Field>
      </div>
    </Modal>
  );
}
