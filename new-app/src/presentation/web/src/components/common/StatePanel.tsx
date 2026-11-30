import React, { useId } from 'react';

export type TruthfulState = 'initial' | 'loading' | 'empty' | 'partial' | 'stale' | 'error' | 'blocked';

export interface StatePanelProps {
  state: TruthfulState;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  lastChecked?: string;
  className?: string;
}

export function StatePanel({
  state,
  title,
  description,
  action,
  lastChecked,
  className = '',
}: StatePanelProps) {
  const role = state === 'error' ? 'alert' : state === 'loading' ? 'status' : 'region';
  const live = state === 'loading' ? 'polite' : state === 'error' ? 'assertive' : 'off';
  const titleId = useId();

  return (
    <section
      className={`state-panel state-panel--${state} border border-border rounded-lg bg-surface p-5 ${className}`}
      role={role}
      aria-labelledby={titleId}
      aria-live={live}
      aria-busy={state === 'loading' || undefined}
    >
      <div className="state-panel__content">
        <h2 id={titleId} className="text-sm font-semibold text-text">{title}</h2>
        {description && <div className="mt-2 text-sm text-text-muted">{description}</div>}
        {lastChecked && <p className="mt-2 text-xs text-text-muted">Last checked {lastChecked}</p>}
      </div>
      {action && <div className="mt-4 flex flex-wrap items-center gap-2">{action}</div>}
    </section>
  );
}
