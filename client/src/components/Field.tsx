import type { ReactNode } from 'react';

export function Field({ label, id, error, hint, children }: {
  label: string;
  id: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && !error && <p className="hint">{hint}</p>}
      {error && <p className="field-error" id={`${id}-error`} role="alert">{error}</p>}
    </div>
  );
}

export const FormMessage = ({ kind, children }: { kind: 'success' | 'error'; children: ReactNode }) => (
  <div className={`form-message ${kind}`} role={kind === 'error' ? 'alert' : 'status'}>{children}</div>
);
