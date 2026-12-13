import { useEffect, useId, useRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { Input } from '@/components/ui/shadcn/input';
import { Textarea } from '@/components/ui/shadcn/textarea';
import { Label } from '@/components/ui/shadcn/label';
import { cn } from '@/lib/utils';

interface Base {
  label: string;
  error?: string;
  hint?: ReactNode;
  className?: string;
}

/** Shakes the control (transitions.dev error-state-shake) each time a new error appears. */
function useShake(error?: string) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!error || !el) return;
    el.classList.remove('is-shaking');
    void el.offsetWidth;
    el.classList.add('is-shaking');
  }, [error]);
  return ref;
}

function Wrap({ label, error, hint, className, id, children }: Base & { id: string; children: ReactNode }) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p id={`${id}-err`} role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}

const a11y = (id: string, error?: string) => ({
  id,
  'aria-invalid': !!error,
  'aria-describedby': error ? `${id}-err` : undefined,
});
const errCls = (error?: string) => cn('t-input', error && 'is-error border-destructive focus-visible:ring-destructive');

export function TextField({ label, error, hint, className, ...rest }: Base & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const ref = useShake(error);
  return (
    <Wrap {...{ label, error, hint, className, id }}>
      <Input ref={ref as React.Ref<HTMLInputElement>} {...rest} {...a11y(id, error)} className={cn('h-10', errCls(error))} />
    </Wrap>
  );
}

export function TextArea({ label, error, hint, className, ...rest }: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  const ref = useShake(error);
  return (
    <Wrap {...{ label, error, hint, className, id }}>
      <Textarea ref={ref as React.Ref<HTMLTextAreaElement>} rows={4} {...rest} {...a11y(id, error)} className={errCls(error)} />
    </Wrap>
  );
}

// Native <select>: best mobile UX and form semantics; styled to match shadcn inputs.
export const selectClass =
  'flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 dark:bg-card';

export function SelectField({ label, error, hint, className, children, ...rest }: Base & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  const ref = useShake(error);
  return (
    <Wrap {...{ label, error, hint, className, id }}>
      <select ref={ref as React.Ref<HTMLSelectElement>} {...rest} {...a11y(id, error)} className={cn(selectClass, errCls(error))}>
        {children}
      </select>
    </Wrap>
  );
}
