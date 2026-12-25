import type { ReactNode } from 'react';
import { cn } from '../ui';

export const VIZ_COLORS = [
  'bg-acid-300 text-ink-950 border-acid-300',
  'bg-sky-300/85 text-ink-950 border-sky-300/80',
  'bg-amber-300/85 text-ink-950 border-amber-300/80',
  'bg-rose-300/85 text-ink-950 border-rose-300/80',
  'bg-violet-300/85 text-ink-950 border-violet-300/80',
  'bg-teal-300/85 text-ink-950 border-teal-300/80',
  'bg-orange-300/85 text-ink-950 border-orange-300/80',
  'bg-lime-200/85 text-ink-950 border-lime-200/80',
  'bg-fuchsia-300/80 text-ink-950 border-fuchsia-300/80',
  'bg-cyan-300/80 text-ink-950 border-cyan-300/80',
];

export const VIZ_HEX = ['#C8F560', '#7DD3FC', '#FCD34D', '#FDA4AF', '#C4B5FD', '#5EEAD4', '#FDBA74', '#D9F99D', '#F0ABFC', '#67E8F9'];

export function VizShell({ children, className, padded = true }: { children: ReactNode; className?: string; padded?: boolean }) {
  return (
    <div className={cn('relative overflow-hidden rounded-2xl border border-white/[0.06] bg-ink-950/70', padded && 'p-4 sm:p-5', className)}>
      <div className="dot-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden />
      <div className="relative">{children}</div>
    </div>
  );
}

export function VizLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('font-mono text-[10px] uppercase tracking-[0.18em] text-mist-500', className)}>{children}</div>;
}

export function Pill({ children, tone = 'default', className }: { children: ReactNode; tone?: 'default' | 'acid' | 'warn' | 'muted' | 'sky'; className?: string }) {
  const tones = {
    default: 'border-white/10 bg-white/[0.05] text-mist-200',
    acid: 'border-acid-300/30 bg-acid-300/10 text-acid-200',
    warn: 'border-amber-300/30 bg-amber-300/10 text-amber-200',
    muted: 'border-white/[0.06] bg-transparent text-mist-500',
    sky: 'border-sky-300/30 bg-sky-300/10 text-sky-200',
  };
  return <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[11px] leading-none', tones[tone], className)}>{children}</span>;
}

export function Metric({ label, value, tone = 'default' }: { label: string; value: ReactNode; tone?: 'default' | 'acid' | 'warn' }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-3 py-2.5">
      <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-mist-500">{label}</div>
      <div className={cn('mt-1 font-mono text-[15px] font-medium', tone === 'acid' && 'text-acid-200', tone === 'warn' && 'text-amber-200', tone === 'default' && 'text-mist-100')}>{value}</div>
    </div>
  );
}

export function GridBox({ rows, cols, children, className, gap = 'gap-1' }: { rows: number; cols: number; children: ReactNode; className?: string; gap?: string }) {
  return (
    <div className={cn('grid', gap, className)} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
      {rows * cols > 0 ? children : null}
    </div>
  );
}

export function arrowText(values: (string | number)[], sep = ' → ') {
  return values.join(sep);
}

export function EmptyViz({ children }: { children: ReactNode }) {
  return <div className="flex min-h-[220px] items-center justify-center text-center text-sm text-mist-500">{children}</div>;
}
