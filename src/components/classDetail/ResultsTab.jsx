// Tab "Bài nộp & Kết quả": xem bài nộp, nhập điểm, nhận xét, "Công bố điểm"
import { useState } from 'react';
import { Megaphone, Paperclip, Save, ClipboardList } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useUI } from '../../context/UIContext';
import { Avatar, Badge, EmptyState, DemoBadge } from '../ui';
import { assignmentStatus, byId, submissionOf } from '../../services/selectors';
import { gradeTest } from '../../services/learningService';
import { fmtDateTime } from '../../utils/date';

export default function ResultsTab({ cls, readOnly }) {
  const { db, actions } = useData();
  const { toast, confirm } = useUI();
  const assignments = db.assignments.filter((a) => a.classId === cls.id).sort((a, b) => b.deadline.localeCompare(a.deadline));
  const [assignmentId, setAssignmentId] = useState(assignments[0]?.id || '');
  const assignment = byId(db.assignments, assignmentId);

  if (!assignment) return <div className="card"><EmptyState icon={ClipboardList} title="Lớp chưa có bài tập nào" /></div>;

  const students = cls.studentIds.map((id) => byId(db.students, id)).filter(Boolean);
  const subs = db.submissions.filter((s) => s.assignmentId === assignment.id);
  const graded = subs.filter((s) => s.score !== null);
  const unpublished = graded.filter((s) => !s.published).length;

  const publish = async () => {
    if (!unpublished) return toast.info('Không có điểm mới cần công bố');
    const ok = await confirm({ title: 'Công bố điểm', message: `Công bố ${unpublished} điểm của "${assignment.title}"? Học viên và phụ huynh sẽ thấy điểm và nhận xét.`, confirmText: 'Công bố' });
    if (ok) {
      actions.publishScores(assignment.id);
      toast.success('Đã công bố điểm cho học viên và phụ huynh');
    }
  };

  return (
    <div className="card p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <select className="input lg:w-[28rem]" value={assignmentId} onChange={(e) => setAssignmentId(e.target.value)}>
          {assignments.map((a) => {
            const pending = db.submissions.filter((s) => s.assignmentId === a.id && s.score === null).length;
            return <option key={a.id} value={a.id}>[{a.type}] {a.title}{pending ? ` — ${pending} bài chưa chấm` : ''}</option>;
          })}
        </select>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm text-slate-500">Đã nộp {subs.length}/{students.length} · Đã chấm {graded.length}</span>
          {!readOnly && (
            <button className="btn btn-success" onClick={publish}>
              <Megaphone className="h-4 w-4" /> Công bố điểm {unpublished > 0 && `(${unpublished})`}
            </button>
          )}
        </div>
      </div>
      <p className="mt-2 text-xs text-slate-500">Hạn nộp: {fmtDateTime(assignment.deadline)} {assignment.type === 'Bài test' && '· Bài test trắc nghiệm được hệ thống tự chấm'}</p>

      <div className="table-wrap mt-4 rounded-xl border border-slate-100">
        <table className="table">
          <thead><tr><th>Học viên</th><th>Bài nộp</th><th>Điểm (0-10)</th><th>Nhận xét</th><th>Trạng thái</th>{!readOnly && <th />}</tr></thead>
          <tbody>
            {students.map((st) => (
              <GradeRow
                key={`${st.id}-${submissionOf(db, assignment.id, st.id)?.gradedAt || ''}`}
                student={st}
                assignment={assignment}
                readOnly={readOnly}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function GradeRow({ student, assignment, readOnly }) {
  const { db, actions } = useData();
  const { toast } = useUI();
  const { sub, label, color } = assignmentStatus(db, assignment, student.id);
  const [score, setScore] = useState(sub?.score ?? '');
  const [comment, setComment] = useState(sub?.comment ?? '');

  const save = () => {
    const n = Number(score);
    if (score === '' || Number.isNaN(n) || n < 0 || n > 10) return toast.error('Điểm phải từ 0 đến 10');
    actions.gradeSubmission(sub.id, { score: n, comment: comment.trim() });
    toast.success(`Đã lưu điểm cho ${student.name} (chưa công bố)`);
  };

  const testResult = sub?.answers ? gradeTest(assignment, sub.answers) : null;

  return (
    <tr>
      <td>
        <div className="flex items-center gap-2"><Avatar name={student.name} size="sm" /><span className="whitespace-nowrap font-medium">{student.name}</span></div>
      </td>
      <td className="min-w-[180px]">
        {!sub && <Badge color={color}>{label}</Badge>}
        {sub && (
          <div className="space-y-1">
            <Badge color={color}>{label}</Badge>
            <p className="text-xs text-slate-500">{fmtDateTime(sub.submittedAt)}</p>
            {sub.files.map((f) => (
              <button key={f.name} onClick={() => toast.info(`Mở file "${f.name}" (giả lập)`)} className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline">
                <Paperclip className="h-3 w-3" /> {f.name} <DemoBadge />
              </button>
            ))}
            {sub.note && <p className="text-xs italic text-slate-500">“{sub.note}”</p>}
            {testResult && <p className="text-xs text-slate-600">Đúng {testResult.correct}/{testResult.total} câu (tự chấm)</p>}
          </div>
        )}
      </td>
      <td>
        <input
          type="number" min="0" max="10" step="0.25"
          className="input w-20 py-1.5"
          value={score}
          onChange={(e) => setScore(e.target.value)}
          disabled={readOnly || !sub}
        />
      </td>
      <td>
        <input className="input min-w-[200px] py-1.5" value={comment} onChange={(e) => setComment(e.target.value)} disabled={readOnly || !sub} placeholder={sub ? 'Nhận xét...' : ''} />
      </td>
      <td className="whitespace-nowrap">
        {!sub ? '—' : sub.published ? <Badge color="green">Đã công bố</Badge> : sub.score !== null ? <Badge color="amber">Chưa công bố</Badge> : <Badge color="red">Chưa chấm</Badge>}
      </td>
      {!readOnly && (
        <td>
          <button className="btn btn-secondary btn-sm" onClick={save} disabled={!sub}><Save className="h-3.5 w-3.5" /> Lưu</button>
        </td>
      )}
    </tr>
  );
}
