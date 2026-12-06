import type { ButtonHTMLAttributes, ReactNode } from 'react';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={`rounded-2xl border border-slate-700/60 bg-slate-900/70 p-5 shadow-lg shadow-black/20 ${className}`}
    >
      {children}
    </section>
  );
}

export function Button({
  children,
  variant = 'primary',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'danger' }) {
  const styles =
    variant === 'primary'
      ? 'bg-teal-400 text-navy-950 hover:bg-teal-300 font-bold'
      : variant === 'danger'
        ? 'bg-transparent text-red-300 border border-red-400/50 hover:bg-red-400/10'
        : 'bg-transparent text-slate-200 border border-slate-600 hover:bg-slate-800';
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:opacity-50 ${styles}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-slate-200">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
      {error && (
        <span role="alert" className="mt-1 block text-xs font-semibold text-amber-400">
          {error}
        </span>
      )}
    </label>
  );
}

export const inputClassName =
  'w-full rounded-xl border border-slate-600 bg-slate-950 px-3 py-2.5 text-slate-100 placeholder:text-slate-500 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-400/40';

export function Stat({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: 'teal' | 'amber' | 'red';
}) {
  const color =
    accent === 'teal'
      ? 'text-teal-300'
      : accent === 'amber'
        ? 'text-amber-300'
        : accent === 'red'
          ? 'text-red-300'
          : 'text-slate-100';
  return (
    <div className="rounded-2xl border border-slate-700/60 bg-slate-900/70 p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
      <p className={`mt-1 font-display text-2xl font-extrabold ${color}`}>{value}</p>
      {sub && <p className="mt-0.5 text-xs text-slate-400">{sub}</p>}
    </div>
  );
}
