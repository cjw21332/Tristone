import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { ToastStack, type Toast, type ToastKind } from '../components/ui/bencho/ToastStack';

type Push = (kind: ToastKind, title: string, body?: string) => void;
const ToastContext = createContext<Push>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const push = useCallback<Push>(
    (kind, title, body = '') => {
      const id = nextId.current++;
      setToasts((t) => [{ id, kind, title, body }, ...t]);
      window.setTimeout(() => dismiss(id), kind === 'error' ? 8000 : 5000);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={push}>
      {children}
      {toasts.length > 0 && (
        <div className="pointer-events-none fixed bottom-4 right-4 z-[100] max-w-[calc(100vw-2rem)] [&_.tst-toast]:pointer-events-auto">
          <ToastStack toasts={toasts} onDismiss={dismiss} />
        </div>
      )}
    </ToastContext.Provider>
  );
}

export const useToast = () => {
  const push = useContext(ToastContext);
  return useMemo(
    () => ({
      success: (title: string, body?: string) => push('success', title, body),
      error: (title: string, body?: string) => push('error', title, body),
      info: (title: string, body?: string) => push('info', title, body),
      warning: (title: string, body?: string) => push('warning', title, body),
    }),
    [push],
  );
};
