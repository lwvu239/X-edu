// ===== LÀM BÀI TEST ONLINE (Học viên) =====
// Đồng hồ đếm ngược, câu hỏi trắc nghiệm, tự động nộp khi hết giờ, tự chấm điểm.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Timer, PlayCircle, Send, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import { Badge } from '../../components/ui';
import { Forbidden } from '../../components/RequireRole';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useUI } from '../../context/UIContext';
import { byId, classesOfStudent, submissionOf } from '../../services/selectors';
import { gradeTest } from '../../services/learningService';
import { fmtDateTime, nowISO } from '../../utils/date';

const fmtClock = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

export default function TakeTestPage() {
  const { assignmentId } = useParams();
  const { user } = useAuth();
  const { db, actions } = useData();
  const { toast, confirm } = useUI();
  const test = byId(db.assignments, assignmentId);
  const sub = test && submissionOf(db, test.id, user.refId);

  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState({});
  const [remaining, setRemaining] = useState(0);
  const endAt = useRef(0);
  const submitted = useRef(false);

  const doSubmit = useCallback(
    (auto = false) => {
      if (submitted.current) return;
      submitted.current = true;
      actions.submitTest({ assignmentId: test.id, studentId: user.refId, answers });
      if (auto) toast.info('Hết giờ! Bài làm đã được tự động nộp.');
      else toast.success('Nộp bài thành công!');
    },
    [actions, answers, test, user.refId, toast],
  );

  // Đồng hồ đếm ngược: tính theo thời điểm kết thúc để không bị lệch khi tab chạy nền
  useEffect(() => {
    if (!started || sub) return undefined;
    const tick = () => {
      const left = Math.max(0, Math.round((endAt.current - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) doSubmit(true);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [started, sub, doSubmit]);

  // Kiểm tra quyền: bài test phải thuộc lớp của học viên
  const allowed = test && test.type === 'Bài test' && classesOfStudent(db, user.refId).some((c) => c.id === test.classId);
  if (!allowed) return <Forbidden home="/student/assignments" message="Bài test không tồn tại hoặc không thuộc lớp của bạn." />;

  const back = (
    <Link to="/student/assignments" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-blue-600">
      <ArrowLeft className="h-4 w-4" /> Bài tập & Kiểm tra
    </Link>
  );

  /* ----- Đã nộp: hiển thị kết quả và đáp án ----- */
  if (sub) {
    const result = gradeTest(test, sub.answers || {});
    return (
      <div className="mx-auto max-w-3xl">
        {back}
        <div className="card p-6 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
          <h1 className="mt-3 text-xl font-bold text-slate-900">{test.title}</h1>
          <p className="text-sm text-slate-500">Nộp lúc {fmtDateTime(sub.submittedAt)}</p>
          <p className="mt-4 text-5xl font-extrabold text-blue-700">{sub.score}<span className="text-xl text-slate-400">/10</span></p>
          <p className="mt-1 text-slate-600">Đúng {result.correct}/{result.total} câu · Hệ thống tự chấm</p>
        </div>
        <div className="mt-6 space-y-3">
          {test.questions.map((q, i) => {
            const chosen = sub.answers?.[i];
            const ok = chosen === q.answer;
            return (
              <div key={i} className="card p-4">
                <p className="flex items-start gap-2 font-medium text-slate-800">
                  {ok ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />}
                  Câu {i + 1}. {q.q}
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {q.options.map((o, j) => (
                    <div
                      key={j}
                      className={`rounded-lg border px-3 py-2 text-sm ${
                        j === q.answer ? 'border-emerald-300 bg-emerald-50 text-emerald-800' : j === chosen ? 'border-red-300 bg-red-50 text-red-800' : 'border-slate-100 text-slate-600'
                      }`}
                    >
                      {'ABCD'[j]}. {o}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const expired = nowISO() > test.deadline;

  /* ----- Chưa bắt đầu ----- */
  if (!started) {
    return (
      <div className="mx-auto max-w-xl">
        {back}
        <div className="card p-8 text-center">
          <Badge color="violet">Bài test</Badge>
          <h1 className="mt-3 text-2xl font-bold text-slate-900">{test.title}</h1>
          <p className="mt-2 text-slate-500">{test.description}</p>
          <div className="mt-6 grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-slate-50 p-3"><p className="text-2xl font-bold">{test.questions.length}</p><p className="text-xs text-slate-500">câu hỏi</p></div>
            <div className="rounded-xl bg-slate-50 p-3"><p className="text-2xl font-bold">{test.duration}</p><p className="text-xs text-slate-500">phút</p></div>
            <div className="rounded-xl bg-slate-50 p-3"><p className="text-sm font-bold">{fmtDateTime(test.deadline)}</p><p className="text-xs text-slate-500">hạn chót</p></div>
          </div>
          {expired ? (
            <p className="mt-6 flex items-center justify-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700"><AlertTriangle className="h-4 w-4" /> Bài test đã hết hạn làm bài</p>
          ) : (
            <>
              <p className="mt-6 text-sm text-slate-500">Khi bấm bắt đầu, đồng hồ sẽ chạy. Bài làm tự động nộp khi hết giờ. Mỗi học viên chỉ được làm 1 lần.</p>
              <button
                className="btn btn-primary mt-4 px-8 py-3"
                onClick={() => {
                  endAt.current = Date.now() + test.duration * 60 * 1000;
                  setRemaining(test.duration * 60);
                  setStarted(true);
                }}
              >
                <PlayCircle className="h-5 w-5" /> Bắt đầu làm bài
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  /* ----- Đang làm bài ----- */
  const answered = Object.keys(answers).length;
  const warning = remaining <= 60;

  const handleSubmit = async () => {
    const missing = test.questions.length - answered;
    const ok = await confirm({
      title: 'Nộp bài',
      message: missing > 0 ? `Bạn còn ${missing} câu chưa trả lời. Vẫn nộp bài?` : 'Bạn chắc chắn muốn nộp bài?',
      confirmText: 'Nộp bài',
    });
    if (ok) doSubmit(false);
  };

  return (
    <div className="mx-auto max-w-3xl">
      {/* Thanh đồng hồ cố định */}
      <div className="sticky top-16 z-10 -mx-4 mb-4 border-b border-slate-200 bg-slate-50/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-semibold text-slate-900">{test.title}</p>
            <p className="text-xs text-slate-500">Đã trả lời {answered}/{test.questions.length} câu</p>
          </div>
          <div className={`flex items-center gap-2 rounded-xl px-4 py-2 font-mono text-lg font-bold ${warning ? 'animate-pulse bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
            <Timer className="h-5 w-5" /> {fmtClock(remaining)}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {test.questions.map((q, i) => (
          <div key={i} className="card p-5">
            <p className="font-medium text-slate-800">Câu {i + 1}. {q.q}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {q.options.map((o, j) => (
                <label key={j} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-sm transition ${answers[i] === j ? 'border-blue-500 bg-blue-50 text-blue-800' : 'border-slate-200 hover:bg-slate-50'}`}>
                  <input type="radio" name={`q-${i}`} checked={answers[i] === j} onChange={() => setAnswers({ ...answers, [i]: j })} className="accent-blue-600" />
                  <span className="font-semibold">{'ABCD'[j]}.</span> {o}
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6 flex justify-end">
        <button className="btn btn-primary px-8 py-3" onClick={handleSubmit}><Send className="h-4 w-4" /> Nộp bài</button>
      </div>
    </div>
  );
}
