import type { ButtonHTMLAttributes, ReactNode } from 'react';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={`rounded-2xl border border-line bg-card p-5 shadow-[0_2px_12px_rgba(41,37,36,0.06)] ${className}`}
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
      ? 'bg-terra text-white hover:bg-terra-dark font-bold'
      : variant === 'danger'
        ? 'bg-transparent text-[#B91C1C] border border-[#FECACA] hover:bg-[#FEF2F2]'
        : 'bg-transparent text-ink border border-line-warm hover:bg-peach-soft';
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-terra disabled:opacity-50 ${styles}`}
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
      <span className="mb-1 block text-sm font-semibold text-ink">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-ink-soft">{hint}</span>}
      {error && (
        <span role="alert" data-estado="erro" className="mt-1 block text-xs font-semibold text-terra-dark">
          {error}
        </span>
      )}
    </label>
  );
}

export const inputClassName =
  'w-full rounded-xl border border-line-warm bg-white px-3 py-2.5 text-ink placeholder:text-[#A8A29E] focus:border-terra focus:outline-none focus:ring-2 focus:ring-terra/30';

export function Stat({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: 'herb' | 'terra' | 'red';
}) {
  const color =
    accent === 'herb'
      ? 'text-herb'
      : accent === 'terra'
        ? 'text-terra'
        : accent === 'red'
          ? 'text-[#B91C1C]'
          : 'text-ink';
  return (
    <div className="rounded-2xl border border-line bg-card p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-ink-soft">{label}</p>
      <p className={`mt-1 font-display text-2xl font-extrabold tabular-nums ${color}`}>{value}</p>
      {sub && <p className="mt-0.5 text-xs text-ink-soft">{sub}</p>}
    </div>
  );
}
