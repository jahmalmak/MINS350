import type { ReactNode } from 'react';

export const Loading = ({ label = 'Loading…' }: { label?: string }) => (
  <div className="state" role="status">{label}</div>
);

export const ErrorState = ({ message, onRetry }: { message: string; onRetry?: () => void }) => (
  <div className="state error" role="alert">
    <p>{message}</p>
    {onRetry && <button className="btn secondary" onClick={onRetry}>Try again</button>}
  </div>
);

export const Empty = ({ children }: { children: ReactNode }) => <div className="state empty">{children}</div>;

export function Async<T>({ state, empty, children }: {
  state: { data: T | null; error: string | null; loading: boolean; reload: () => void };
  empty?: (data: T) => ReactNode | null;
  children: (data: T) => ReactNode;
}) {
  if (state.loading && !state.data) return <Loading />;
  if (state.error) return <ErrorState message={state.error} onRetry={state.reload} />;
  if (!state.data) return null;
  const e = empty?.(state.data);
  if (e) return <Empty>{e}</Empty>;
  return <>{children(state.data)}</>;
}
