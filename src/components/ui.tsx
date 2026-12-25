import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Check, CircleAlert, X } from 'lucide-react';
import type { Check as CheckType } from '../engine/types';
import type { CategoryId, Difficulty } from '../engine/categories';
import { CATEGORY_MAP } from '../engine/categories';

const DIFFICULTY_CLASS: Record<Difficulty, string> = {
  'Warm-up': 'border-acid-300/25 bg-acid-300/[0.07] text-acid-200',
  Intermediate: 'border-sky-300/25 bg-sky-300/[0.07] text-sky-200',
  Advanced: 'border-amber-300/25 bg-amber-300/[0.07] text-amber-200',
  Expert: 'border-rose-300/25 bg-rose-300/[0.07] text-rose-200',
};

export function DifficultyPill({ difficulty }: { difficulty: Difficulty }) {
  return (
    <span className={cn('inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em]', DIFFICULTY_CLASS[difficulty])}>
      {difficulty}
    </span>
  );
}

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export function ProgressBar({ value, max = 100, className = '', tone = 'acid' }: { value: number; max?: number; className?: string; tone?: 'acid' | 'mist' }) {
  const pct = max <= 0 ? 0 : Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={cn('h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]', className)} role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div
        className={cn('h-full rounded-full transition-[width] duration-700 ease-out', tone === 'acid' ? 'bg-gradient-to-r from-acid-400 to-acid-200' : 'bg-mist-400')}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function CategoryPill({ category, short = false }: { category: CategoryId; short?: boolean }) {
  const info = CATEGORY_MAP[category];
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.035] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-mist-300">
      <span className="h-1.5 w-1.5 rounded-full bg-acid-300/80" aria-hidden />
      {short ? info.short : info.name}
    </span>
  );
}

export function StatusPill({ ok, children, okText, failText }: { ok: boolean; children?: ReactNode; okText?: string; failText?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider',
        ok ? 'bg-acid-300/10 text-acid-200' : 'bg-amber-400/10 text-amber-200',
      )}
    >
      {ok ? <Check size={12} strokeWidth={2.5} /> : <CircleAlert size={12} strokeWidth={2.5} />}
      {children ?? (ok ? okText ?? 'Verified' : failText ?? 'Check')}
    </span>
  );
}

export function IconButton({ label, children, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button type="button" aria-label={label} title={label} className={cn('icon-btn', className)} {...rest}>
      {children}
    </button>
  );
}

export function SectionHeading({ eyebrow, title, children, className }: { eyebrow?: string; title: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <div className={cn('mb-6 flex flex-wrap items-end justify-between gap-4', className)}>
      <div>
        {eyebrow && <div className="eyebrow mb-2">{eyebrow}</div>}
        <h2 className="font-display text-2xl font-semibold tracking-tight text-mist-100 sm:text-3xl">{title}</h2>
      </div>
      {children}
    </div>
  );
}

export function CheckRow({ check }: { check: CheckType }) {
  return (
    <li className="flex items-start justify-between gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] px-3 py-2.5">
      <span className="flex min-w-0 items-start gap-2 text-[13px] leading-snug text-mist-300">
        <span className={cn('mt-0.5 flex h-4 w-4 flex-none items-center justify-center rounded-full', check.ok ? 'bg-acid-300/15 text-acid-200' : 'bg-amber-400/15 text-amber-200')}>
          {check.ok ? <Check size={11} strokeWidth={3} /> : <X size={11} strokeWidth={3} />}
        </span>
        <span className="min-w-0 break-words">{check.label}</span>
      </span>
      <span className={cn('flex-none font-mono text-[11px]', check.ok ? 'text-acid-200/90' : 'text-amber-200/90')}>{check.value}</span>
    </li>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="rounded-md border border-white/10 bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-mist-300">{children}</kbd>;
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-mist-300">
        <CircleAlert size={22} />
      </div>
      <h3 className="font-display text-xl font-semibold">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-mist-400">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
