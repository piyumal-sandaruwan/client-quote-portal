export function PageLoader({ label = 'Loading' }: { label?: string }) {
  return (
    <div
      className="flex min-h-[45vh] flex-col items-center justify-center gap-4 text-slate-600"
      role="status"
      aria-live="polite"
    >
      <span
        className="size-8 animate-spin rounded-full border-[3px] border-indigo-100 border-t-indigo-600"
        aria-hidden="true"
      />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

export function InlineAlert({
  children,
  tone = 'error',
}: {
  children: string;
  tone?: 'error' | 'success';
}) {
  const style =
    tone === 'error'
      ? 'border-rose-200 bg-rose-50 text-rose-800'
      : 'border-emerald-200 bg-emerald-50 text-emerald-800';
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-xl border px-4 py-3 text-sm ${style}`}
    >
      {children}
    </div>
  );
}

export function EmptyState({
  title,
  detail,
  action,
}: {
  title: string;
  detail: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span
        className="mb-5 grid size-14 place-items-center rounded-2xl bg-indigo-50 text-indigo-700"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="size-6"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <path d="M7 7h10M7 12h10M7 17h6" strokeLinecap="round" />
          <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
        </svg>
      </span>
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">{detail}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
