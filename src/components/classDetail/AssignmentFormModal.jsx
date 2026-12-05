// Form giao bài tập (tự luận/kỹ năng) hoặc bài test trắc nghiệm có thời gian làm bài
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Modal, Field } from '../ui';
import { useData } from '../../context/DataContext';
import { useUI } from '../../context/UIContext';
import { addDays, today } from '../../utils/date';

const emptyQuestion = () => ({ q: '', options: ['', '', '', ''], answer: 0 });

export default function AssignmentFormModal({ classId, onClose }) {
  const { actions } = useData();
  const { toast } = useUI();
  const [form, setForm] = useState({
    type: 'Bài tập', title: '', description: '', deadline: `${addDays(today(), 7)}T23:59`, duration: 15,
  });
  const [questions, setQuestions] = useState([emptyQuestion()]);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const isTest = form.type === 'Bài test';

  const updateQ = (i, patch) => setQuestions(questions.map((q, idx) => (idx === i ? { ...q, ...patch } : q)));
  const updateOpt = (i, j, value) => updateQ(i, { options: questions[i].options.map((o, k) => (k === j ? value : o)) });

  const submit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error('Vui lòng nhập tên bài');
    if (!form.deadline) return toast.error('Vui lòng chọn hạn nộp');
    if (isTest) {
      if (!(Number(form.duration) > 0)) return toast.error('Thời gian làm bài phải lớn hơn 0');
      const invalid = questions.some((q) => !q.q.trim() || q.options.some((o) => !o.trim()));
      if (invalid) return toast.error('Vui lòng nhập đủ nội dung câu hỏi và 4 đáp án');
    }
    actions.addAssignment({
      classId,
      type: form.type,
      title: form.title.trim(),
      description: form.description.trim(),
      deadline: form.deadline,
      duration: isTest ? Number(form.duration) : null,
      questions: isTest ? questions : [],
    });
    toast.success(`Đã giao ${form.type.toLowerCase()} cho lớp`);
    onClose();
  };

  return (
    <Modal open onClose={onClose} title="Giao bài tập / bài test" size="lg">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Loại" required>
            <select className="input" value={form.type} onChange={set('type')}>
              <option>Bài tập</option>
              <option>Bài test</option>
            </select>
          </Field>
          <Field label="Hạn nộp" required>
            <input type="datetime-local" className="input" value={form.deadline} onChange={set('deadline')} />
          </Field>
          {isTest && (
            <Field label="Thời gian làm bài (phút)" required>
              <input type="number" min="1" className="input" value={form.duration} onChange={set('duration')} />
            </Field>
          )}
        </div>
        <Field label="Tên bài" required>
          <input className="input" value={form.title} onChange={set('title')} placeholder={isTest ? 'VD: Mini test Unit 4' : 'VD: Writing Task 2 - Discussion essay'} />
        </Field>
        <Field label="Mô tả / yêu cầu">
          <textarea className="input" rows={2} value={form.description} onChange={set('description')} />
        </Field>

        {/* Soạn câu hỏi trắc nghiệm (chỉ với bài test) */}
        {isTest && (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-slate-700">Câu hỏi trắc nghiệm ({questions.length}) — chọn ô tròn để đánh dấu đáp án đúng</p>
            {questions.map((q, i) => (
              <div key={i} className="rounded-xl border border-slate-200 p-4">
                <div className="flex gap-2">
                  <span className="mt-2 text-sm font-semibold text-slate-500">{i + 1}.</span>
                  <input className="input" value={q.q} onChange={(e) => updateQ(i, { q: e.target.value })} placeholder="Nội dung câu hỏi" />
                  {questions.length > 1 && (
                    <button type="button" className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600" onClick={() => setQuestions(questions.filter((_, k) => k !== i))} aria-label="Xóa câu">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {q.options.map((o, j) => (
                    <label key={j} className="flex items-center gap-2">
                      <input type="radio" name={`answer-${i}`} checked={q.answer === j} onChange={() => updateQ(i, { answer: j })} className="h-4 w-4 accent-emerald-600" />
                      <span className="w-5 text-sm font-medium text-slate-500">{'ABCD'[j]}.</span>
                      <input className="input py-1.5" value={o} onChange={(e) => updateOpt(i, j, e.target.value)} placeholder={`Đáp án ${'ABCD'[j]}`} />
                    </label>
                  ))}
                </div>
              </div>
            ))}
            <button type="button" className="btn btn-secondary" onClick={() => setQuestions([...questions, emptyQuestion()])}>
              <Plus className="h-4 w-4" /> Thêm câu hỏi
            </button>
          </div>
        )}

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Hủy</button>
          <button type="submit" className="btn btn-primary">Giao bài</button>
        </div>
      </form>
    </Modal>
  );
}
