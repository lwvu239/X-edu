// Tab "Học tập & Bài tập": link học online, học liệu (slide/PDF/link), bài tập & bài test
import { useState } from 'react';
import { FileText, Presentation, Link2, Trash2, Plus, Upload, Video, ClipboardList, Timer } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useUI } from '../../context/UIContext';
import { Badge, DemoBadge, EmptyState, Field } from '../ui';
import AssignmentFormModal from './AssignmentFormModal';
import { fmtDateTime } from '../../utils/date';

const MATERIAL_ICON = { Slide: Presentation, PDF: FileText, Link: Link2 };

export default function LearningTab({ cls, readOnly }) {
  const { db, actions } = useData();
  const { toast, confirm } = useUI();
  const [link, setLink] = useState(cls.onlineLink || '');
  const [mat, setMat] = useState({ title: '', type: 'Slide', url: '' });
  const [showAssign, setShowAssign] = useState(false);

  const materials = db.materials.filter((m) => m.classId === cls.id);
  const assignments = db.assignments.filter((a) => a.classId === cls.id).sort((a, b) => b.deadline.localeCompare(a.deadline));

  const saveLink = () => {
    actions.updateClass(cls.id, { onlineLink: link.trim() });
    toast.success('Đã cập nhật link học online cho lớp');
  };

  const addMaterial = (e) => {
    e.preventDefault();
    if (!mat.title.trim() || !mat.url.trim()) return toast.error('Vui lòng nhập tiêu đề và chọn file / nhập link');
    actions.addMaterial({ ...mat, classId: cls.id });
    setMat({ title: '', type: 'Slide', url: '' });
    toast.success('Đã đăng học liệu');
  };

  const removeMaterial = async (m) => {
    if (await confirm({ title: 'Xóa học liệu', message: `Xóa "${m.title}"?`, confirmText: 'Xóa', danger: true })) {
      actions.deleteMaterial(m.id);
      toast.success('Đã xóa học liệu');
    }
  };

  const removeAssignment = async (a) => {
    const ok = await confirm({ title: 'Xóa bài tập', message: `Xóa "${a.title}" và toàn bộ bài nộp liên quan?`, confirmText: 'Xóa', danger: true });
    if (ok) {
      actions.deleteAssignment(a.id);
      toast.success('Đã xóa bài tập');
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Cột 1: link online + học liệu */}
      <div className="space-y-6">
        <div className="card p-5">
          <h3 className="flex items-center gap-2 font-semibold text-slate-900"><Video className="h-4 w-4 text-blue-600" /> Link học online (Zoom / Meet)</h3>
          <div className="mt-3 flex gap-2">
            <input className="input" value={link} onChange={(e) => setLink(e.target.value)} disabled={readOnly} placeholder="https://zoom.us/j/..." />
            {!readOnly && <button className="btn btn-primary shrink-0" onClick={saveLink}>Lưu</button>}
          </div>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-slate-900">Học liệu ({materials.length})</h3>
          {!readOnly && (
            <form onSubmit={addMaterial} className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
              <Field label="Tiêu đề" className="sm:col-span-2">
                <input className="input" value={mat.title} onChange={(e) => setMat({ ...mat, title: e.target.value })} placeholder="VD: Slide Unit 4 - Speaking" />
              </Field>
              <Field label="Loại">
                <select className="input" value={mat.type} onChange={(e) => setMat({ ...mat, type: e.target.value, url: '' })}>
                  <option value="Slide">Slide</option>
                  <option value="PDF">PDF</option>
                  <option value="Link">Link Zoom/Meet/Web</option>
                </select>
              </Field>
              {mat.type === 'Link' ? (
                <Field label="Đường dẫn">
                  <input className="input" value={mat.url} onChange={(e) => setMat({ ...mat, url: e.target.value })} placeholder="https://..." />
                </Field>
              ) : (
                <Field label={<span className="inline-flex items-center gap-1">Chọn file <DemoBadge /></span>}>
                  <input
                    type="file"
                    accept={mat.type === 'PDF' ? '.pdf' : '.ppt,.pptx,.pdf'}
                    className="block w-full text-xs text-slate-600 file:mr-2 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-blue-700"
                    onChange={(e) => setMat({ ...mat, url: e.target.files?.[0]?.name || '' })}
                  />
                </Field>
              )}
              <div className="sm:col-span-2">
                <button type="submit" className="btn btn-primary"><Upload className="h-4 w-4" /> Đăng học liệu</button>
              </div>
            </form>
          )}
          {materials.length === 0 ? (
            <EmptyState title="Chưa có học liệu" />
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {materials.map((m) => {
                const Icon = MATERIAL_ICON[m.type] || FileText;
                return (
                  <li key={m.id} className="flex items-center gap-3 py-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600"><Icon className="h-4 w-4" /></div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-800">{m.title}</p>
                      <p className="truncate text-xs text-slate-500">{m.type} · {m.url} · {fmtDateTime(m.createdAt)}</p>
                    </div>
                    {!readOnly && (
                      <button className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600" onClick={() => removeMaterial(m)} aria-label="Xóa">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Cột 2: bài tập / bài test */}
      <div className="card p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold text-slate-900">Bài tập & Bài test ({assignments.length})</h3>
          {!readOnly && (
            <button className="btn btn-primary btn-sm" onClick={() => setShowAssign(true)}><Plus className="h-4 w-4" /> Giao bài mới</button>
          )}
        </div>
        {assignments.length === 0 ? (
          <EmptyState icon={ClipboardList} title="Chưa giao bài nào" />
        ) : (
          <ul className="mt-4 space-y-3">
            {assignments.map((a) => {
              const subs = db.submissions.filter((s) => s.assignmentId === a.id);
              return (
                <li key={a.id} className="rounded-xl border border-slate-100 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Badge color={a.type === 'Bài test' ? 'violet' : 'blue'}>{a.type}</Badge>
                      <p className="mt-1.5 font-medium text-slate-800">{a.title}</p>
                    </div>
                    {!readOnly && (
                      <button className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600" onClick={() => removeAssignment(a)} aria-label="Xóa">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-500">{a.description}</p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span>Hạn nộp: <b className="text-slate-700">{fmtDateTime(a.deadline)}</b></span>
                    {a.duration && <span className="inline-flex items-center gap-1"><Timer className="h-3 w-3" /> {a.duration} phút · {a.questions.length} câu</span>}
                    <span>Đã nộp: <b className="text-slate-700">{subs.length}/{cls.studentIds.length}</b></span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {showAssign && <AssignmentFormModal classId={cls.id} onClose={() => setShowAssign(false)} />}
    </div>
  );
}
