// ===== CONTEXT GIAO DIỆN: THÔNG BÁO (TOAST) & HỘP THOẠI XÁC NHẬN =====
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X, AlertTriangle } from 'lucide-react';
import { Modal } from '../components/ui';

const UIContext = createContext(null);

const TOAST_STYLE = {
  success: { icon: CheckCircle2, cls: 'text-emerald-600' },
  error: { icon: AlertCircle, cls: 'text-red-600' },
  info: { icon: Info, cls: 'text-blue-600' },
};

export function UIProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);
  const resolver = useRef(null);

  const remove = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const push = useCallback(
    (type, message) => {
      const id = Math.random().toString(36).slice(2);
      setToasts((t) => [...t, { id, type, message }]);
      setTimeout(() => remove(id), 3500);
    },
    [remove],
  );

  // confirm({ title, message, confirmText, danger }) => Promise<boolean>
  const confirm = useCallback(
    (opts) =>
      new Promise((resolve) => {
        resolver.current = resolve;
        setConfirmState(opts);
      }),
    [],
  );
  const closeConfirm = (result) => {
    resolver.current?.(result);
    setConfirmState(null);
  };

  const value = useMemo(
    () => ({
      toast: {
        success: (m) => push('success', m),
        error: (m) => push('error', m),
        info: (m) => push('info', m),
      },
      confirm,
    }),
    [push, confirm],
  );

  return (
    <UIContext.Provider value={value}>
      {children}

      {/* Khu vực hiển thị toast */}
      <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2">
        {toasts.map((t) => {
          const { icon: Icon, cls } = TOAST_STYLE[t.type];
          return (
            <div key={t.id} className="pointer-events-auto flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-lg animate-[fadeIn_.2s_ease-out]">
              <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${cls}`} />
              <p className="flex-1 text-sm text-slate-700">{t.message}</p>
              <button onClick={() => remove(t.id)} className="text-slate-400 hover:text-slate-600" aria-label="Đóng">
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Hộp thoại xác nhận dùng chung */}
      <Modal open={!!confirmState} onClose={() => closeConfirm(false)} title={confirmState?.title || 'Xác nhận'} size="sm">
        <div className="flex gap-3">
          {confirmState?.danger && (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50">
              <AlertTriangle className="h-5 w-5 text-red-600" />
            </div>
          )}
          <p className="text-sm text-slate-600">{confirmState?.message}</p>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button className="btn btn-secondary" onClick={() => closeConfirm(false)}>Hủy</button>
          <button className={`btn ${confirmState?.danger ? 'btn-danger' : 'btn-primary'}`} onClick={() => closeConfirm(true)}>
            {confirmState?.confirmText || 'Đồng ý'}
          </button>
        </div>
      </Modal>
    </UIContext.Provider>
  );
}

export const useUI = () => useContext(UIContext);
