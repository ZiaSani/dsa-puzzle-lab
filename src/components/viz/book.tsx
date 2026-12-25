import type { ComponentType } from 'react';
import { cn } from '../ui';
import type { GridCell, Tone, ViewSpec } from '../../engine/bookView';
import { Metric, Pill, VIZ_HEX, VizLabel, VizShell } from './primitives';

type VizProps = { state: any; frame?: any };

const TONE_BOX: Record<Tone, string> = {
  acid: 'border-acid-300/60 bg-acid-300/15 text-acid-100',
  sky: 'border-sky-300/50 bg-sky-300/15 text-sky-100',
  amber: 'border-amber-300/50 bg-amber-300/15 text-amber-100',
  rose: 'border-rose-300/50 bg-rose-300/15 text-rose-100',
  violet: 'border-violet-300/50 bg-violet-300/15 text-violet-100',
  teal: 'border-teal-300/50 bg-teal-300/15 text-teal-100',
  muted: 'border-white/10 bg-white/[0.03] text-mist-300',
};

const TONE_DOT: Record<Tone, string> = {
  acid: 'bg-acid-300 text-ink-950',
  sky: 'bg-sky-300 text-ink-950',
  amber: 'bg-amber-300 text-ink-950',
  rose: 'bg-rose-300 text-ink-950',
  violet: 'bg-violet-300 text-ink-950',
  teal: 'bg-teal-300 text-ink-950',
  muted: 'bg-ink-800 text-mist-300',
};

function normaliseCell(c: GridCell): { text: string; sub?: string; tone?: Tone; ring?: boolean; dim?: boolean } {
  if (typeof c === 'object' && c !== null) return { text: String(c.text), sub: c.sub, tone: c.tone, ring: c.ring, dim: c.dim };
  return { text: String(c) };
}

function Stats({ stats }: { stats: ViewSpec['stats'] }) {
  if (!stats || stats.length === 0) return null;
  return (
    <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
      {stats.map((s, i) => (
        <Metric key={`${s.label}-${i}`} label={s.label} value={s.value} tone={i === 0 ? 'acid' : 'default'} />
      ))}
    </div>
  );
}

function TokensView({ spec }: { spec: Extract<ViewSpec, { kind: 'tokens' }> }) {
  return (
    <div
      className={cn('flex flex-wrap items-center justify-center gap-2', spec.columns ? 'grid' : undefined)}
      style={spec.columns ? { gridTemplateColumns: `repeat(${spec.columns}, minmax(0, 1fr))` } : undefined}
    >
      {spec.items.map((it, i) => (
        <div key={i} className="relative">
          {it.mark && (
            <span className="absolute -right-1.5 -top-2 z-10 rounded-full border border-acid-300/50 bg-ink-900 px-1 font-mono text-[9px] font-semibold text-acid-200">
              {it.mark}
            </span>
          )}
          <div
            className={cn(
              'flex min-w-[34px] flex-col items-center justify-center rounded-xl border px-2 py-1.5 font-mono transition-colors',
              it.tone ? TONE_BOX[it.tone] : 'border-white/10 bg-white/[0.035] text-mist-100',
              it.ring && 'ring-2 ring-acid-300/70 ring-offset-2 ring-offset-ink-950',
            )}
          >
            <span className="whitespace-nowrap text-[13px] font-semibold leading-tight">{it.text}</span>
            {it.sub && <span className="mt-0.5 whitespace-nowrap text-[9px] font-normal text-mist-400">{it.sub}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}

function NumbersView({ spec }: { spec: Extract<ViewSpec, { kind: 'numbers' }> }) {
  return (
    <div className="flex flex-wrap items-stretch justify-center gap-2.5">
      {spec.items.map((it, i) => (
        <div
          key={i}
          className={cn(
            'flex min-w-[120px] max-w-full flex-col items-center justify-center rounded-2xl border px-4 py-3 text-center',
            it.tone ? TONE_BOX[it.tone] : 'border-white/[0.08] bg-white/[0.03] text-mist-100',
          )}
        >
          <span className="break-all font-mono text-xl font-semibold leading-tight sm:text-2xl">{it.value}</span>
          {it.label && <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-mist-400">{it.label}</span>}
        </div>
      ))}
    </div>
  );
}

function BarsView({ spec }: { spec: Extract<ViewSpec, { kind: 'bars' }> }) {
  const max = Math.max(1, spec.max ?? Math.max(...spec.items.map((i) => Math.abs(i.value)), 0));
  return (
    <div className="space-y-2">
      {spec.items.map((it, i) => (
        <div key={i} className="flex items-center gap-3">
          <span className="w-16 flex-none truncate text-right font-mono text-[10px] text-mist-400 sm:w-24">{it.label}</span>
          <div className="h-6 min-w-0 flex-1 overflow-hidden rounded-lg border border-white/[0.06] bg-white/[0.02]">
            <div
              className={cn('flex h-full items-center justify-end rounded-lg px-2 font-mono text-[10px] font-semibold transition-[width] duration-300', it.tone ? TONE_DOT[it.tone] : 'bg-acid-300/80 text-ink-950')}
              style={{ width: `${Math.max(it.value === 0 ? 0 : 4, (Math.abs(it.value) / max) * 100)}%` }}
            >
              <span className="whitespace-nowrap">{it.display ?? it.value}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function GridView({ spec }: { spec: Extract<ViewSpec, { kind: 'grid' }> }) {
  const cols = Math.max(1, ...spec.cells.map((r) => r.length));
  const unit = cols <= 3 ? 76 : cols <= 6 ? 58 : cols <= 9 ? 48 : cols <= 13 ? 38 : 28;
  const highlight = new Set((spec.highlight ?? []).map(([r, c]) => `${r},${c}`));
  const hasColLabels = Boolean(spec.colLabels?.length);
  const hasRowLabels = Boolean(spec.rowLabels?.length);
  const size = spec.cellSize ?? 'auto';
  const textCls =
    size === 'xs' ? 'text-[8px]' : size === 'sm' ? 'text-[10px]' : size === 'lg' ? 'text-base sm:text-lg' : cols > 12 ? 'text-[9px]' : cols > 8 ? 'text-[11px]' : cols > 5 ? 'text-[13px]' : 'text-base';
  const subCls = size === 'xs' || cols > 12 ? 'text-[7px]' : 'text-[9px]';
  const padCls = size === 'xs' ? 'p-0.5' : cols > 12 ? 'p-1' : 'p-1.5';
  return (
    <div className="mx-auto w-full overflow-x-auto">
      <div className="mx-auto" style={{ maxWidth: (hasRowLabels ? 28 : 0) + cols * unit + (cols - 1) * 4 }}>
        {hasColLabels && (
          <div className="mb-1 grid gap-1" style={{ gridTemplateColumns: `${hasRowLabels ? '24px ' : ''}repeat(${cols}, minmax(0, 1fr))` }}>
            {hasRowLabels && <span />}
            {spec.colLabels!.map((l, i) => (
              <span key={i} className="truncate text-center font-mono text-[9px] text-mist-500">{l}</span>
            ))}
          </div>
        )}
        <div className="space-y-1">
          {spec.cells.map((row, r) => (
            <div key={r} className="grid items-stretch gap-1" style={{ gridTemplateColumns: `${hasRowLabels ? '24px ' : ''}repeat(${cols}, minmax(0, 1fr))` }}>
              {hasRowLabels && <span className="flex items-center justify-end pr-1 font-mono text-[9px] text-mist-500">{spec.rowLabels![r] ?? ''}</span>}
              {Array.from({ length: cols }, (_, c) => {
                const cell = normaliseCell(row[c] ?? '');
                const hl = highlight.has(`${r},${c}`);
                return (
                  <div
                    key={c}
                    className={cn(
                      'flex min-h-[28px] min-w-0 flex-col items-center justify-center overflow-hidden rounded-lg border text-center leading-tight',
                      padCls,
                      textCls,
                      cell.tone ? TONE_BOX[cell.tone] : 'border-white/[0.07] bg-white/[0.025] text-mist-200',
                      cell.ring && 'ring-2 ring-acid-300/80',
                      hl && !cell.tone && 'border-acid-300/50 bg-acid-300/10 text-acid-100',
                      hl && 'ring-2 ring-acid-300/70',
                      cell.dim && 'opacity-35',
                    )}
                    style={{ minHeight: size === 'xs' ? 20 : size === 'sm' ? 26 : Math.min(64, unit - 8) }}
                  >
                    {cell.text !== '' && <span className="max-w-full break-words font-mono font-semibold">{cell.text}</span>}
                    {cell.sub && <span className={cn('max-w-full whitespace-nowrap font-mono font-normal text-mist-400', subCls)}>{cell.sub}</span>}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TableView({ spec }: { spec: Extract<ViewSpec, { kind: 'table' }> }) {
  const highlight = new Set((spec.highlight ?? []).map(([r, c]) => `${r},${c}`));
  return (
    <div className="overflow-x-auto">
      <table className="mx-auto border-separate border-spacing-1 font-mono text-[11px]">
        {spec.colHeaders && (
          <thead>
            <tr>
              {spec.rowHeaders && <th />}
              {spec.colHeaders.map((h, c) => (
                <th key={c} className="px-1.5 py-1 text-center text-[9px] font-normal text-mist-500">{h}</th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {spec.rows.map((row, r) => (
            <tr key={r}>
              {spec.rowHeaders && <th className="px-1.5 py-1 text-right text-[9px] font-normal text-mist-500">{spec.rowHeaders[r]}</th>}
              {row.map((cell, c) => {
                const tone = spec.cellTones?.[`${r},${c}`];
                const hl = highlight.has(`${r},${c}`);
                return (
                  <td
                    key={c}
                    className={cn(
                      'min-w-[30px] rounded-lg border px-2 py-1.5 text-center',
                      tone ? TONE_BOX[tone] : 'border-white/[0.07] bg-white/[0.025] text-mist-200',
                      hl && 'ring-2 ring-acid-300/80',
                    )}
                  >
                    {cell}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StackView({ spec }: { spec: Extract<ViewSpec, { kind: 'stack' }> }) {
  const max = spec.max ?? Math.max(1, ...spec.items.map((i) => i.value));
  const items = [...spec.items].reverse(); // array is bottom → top; draw top first
  return (
    <div className="mx-auto flex max-w-[420px] flex-col items-center gap-1">
      {items.map((p, i) => (
        <div
          key={`${p.value}-${i}`}
          className={cn(
            'flex h-8 items-center justify-center rounded-full border font-mono text-[12px] font-semibold shadow-sm transition-all',
            p.tone ? TONE_BOX[p.tone] : 'border-white/10 bg-white/[0.05] text-mist-100',
          )}
          style={{ width: `${34 + (p.value / max) * 62}%` }}
          title={p.label}
        >
          {p.label ?? p.value}
        </div>
      ))}
      <div className="mt-1 h-1.5 w-full max-w-[300px] rounded-full bg-white/10" />
      <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-mist-500">plate</span>
    </div>
  );
}

function PegsView({ spec }: { spec: Extract<ViewSpec, { kind: 'pegs' }> }) {
  const max = Math.max(1, ...spec.pegs.flatMap((p) => p.disks));
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-4">
      {spec.pegs.map((peg, pi) => {
        const active = spec.activePegs?.includes(pi);
        return (
          <div key={peg.name} className="flex flex-col items-center">
            <div className={cn('relative flex w-full max-w-[170px] flex-col-reverse items-center justify-start gap-1 rounded-t-xl border-b-4 px-2 pb-1 pt-2', active ? 'border-acid-300/70 bg-acid-300/[0.05]' : 'border-white/15 bg-white/[0.02]')} style={{ minHeight: 138 }}>
              <div aria-hidden className="absolute bottom-0 top-0 left-1/2 w-1.5 -translate-x-1/2 rounded-full bg-white/10" />
              {peg.disks.map((d, di) => (
                <div
                  key={`${d}-${di}`}
                  className={cn(
                    'relative z-10 flex h-5 items-center justify-center rounded-full border font-mono text-[10px] font-semibold',
                    spec.moving === d ? 'border-amber-300/80 bg-amber-300/25 text-amber-100' : 'border-acid-300/50 bg-acid-300/15 text-acid-100',
                  )}
                  style={{ width: `${28 + (d / max) * 68}%` }}
                >
                  {d}
                </div>
              ))}
            </div>
            <span className="mt-2 font-mono text-[11px] uppercase tracking-[0.16em] text-mist-400">{peg.name}</span>
          </div>
        );
      })}
    </div>
  );
}

function SetsView({ spec }: { spec: Extract<ViewSpec, { kind: 'sets' }> }) {
  const maxRumor = spec.maxRumor ?? Math.max(1, ...spec.people.flatMap((p) => p.rumors));
  const all = Array.from({ length: maxRumor }, (_, i) => i + 1);
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {spec.people.map((p, i) => {
        const has = new Set(p.rumors);
        return (
          <div key={i} className={cn('rounded-xl border px-3 py-2.5', p.tone ? TONE_BOX[p.tone] : 'border-white/[0.07] bg-white/[0.025]')}>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="font-mono text-[12px] font-semibold">{p.name}</span>
              {p.sub && <span className="font-mono text-[9px] text-mist-400">{p.sub}</span>}
            </div>
            <div className="flex flex-wrap gap-1">
              {all.map((r) => (
                <span
                  key={r}
                  className={cn(
                    'flex h-5 w-5 items-center justify-center rounded-md border font-mono text-[9px]',
                    has.has(r) ? 'border-current bg-current/15' : 'border-white/[0.06] text-mist-600 opacity-50',
                  )}
                  aria-label={has.has(r) ? `knows rumor ${r}` : `does not know rumor ${r}`}
                >
                  {has.has(r) ? r : '·'}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function PermView({ spec }: { spec: Extract<ViewSpec, { kind: 'perm' }> }) {
  const sw = spec.swapped;
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {spec.order.map((v, i) => {
          const hi = sw ? i === sw[0] || i === sw[1] : false;
          const arrow = spec.moveDir === 'left' ? '←' : spec.moveDir === 'right' ? '→' : null;
          return (
            <div key={i} className="flex flex-col items-center gap-1">
              <div
                className={cn(
                  'flex h-11 w-11 items-center justify-center rounded-2xl border font-mono text-lg font-semibold transition-colors',
                  hi ? 'border-acid-300 bg-acid-300 text-ink-950' : 'border-white/10 bg-white/[0.035] text-mist-100',
                )}
              >
                {v}
              </div>
              <span className="font-mono text-[9px] text-mist-500">{i + 1}</span>
              {arrow && hi && <span className="-mt-1 font-mono text-[12px] text-acid-300">{arrow}</span>}
            </div>
          );
        })}
      </div>
      {spec.moveDir && <Pill tone="acid">{spec.moveDir === 'left' ? 'moving left' : 'moving right'}</Pill>}
    </div>
  );
}

function PansView({ spec }: { spec: Extract<ViewSpec, { kind: 'pans' }> }) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="grid w-full max-w-[520px] grid-cols-1 items-end gap-3 sm:grid-cols-2">
        {spec.pans.map((pan, i) => (
          <div key={i} className="flex flex-col items-center">
            <VizLabel className="mb-1.5">{pan.label}</VizLabel>
            <div className={cn('flex min-h-[86px] w-full flex-wrap content-center items-center justify-center gap-1.5 rounded-b-[28px] rounded-t-lg border-2 px-3 pb-4 pt-3', i === 0 ? 'border-acid-300/50 bg-acid-300/[0.07]' : 'border-sky-300/40 bg-sky-300/[0.05]')}>
              {pan.items.length === 0 ? (
                <span className="font-mono text-[11px] text-mist-600">—</span>
              ) : (
                pan.items.map((it, k) => (
                  <span key={k} className={cn('flex h-8 min-w-8 items-center justify-center rounded-full border px-1.5 font-mono text-[11px] font-semibold', it.tone ? TONE_BOX[it.tone] : 'border-white/15 bg-white/[0.05] text-mist-100')}>
                    {it.text}
                  </span>
                ))
              )}
            </div>
            {pan.weight && <span className="mt-2 font-mono text-[11px] text-mist-300">{pan.weight}</span>}
          </div>
        ))}
      </div>
      {spec.verdict && <Pill tone={spec.verdictTone === 'amber' ? 'warn' : spec.verdictTone === 'sky' ? 'sky' : 'acid'}>{spec.verdict}</Pill>}
    </div>
  );
}

function PlaneView({ spec }: { spec: Extract<ViewSpec, { kind: 'plane' }> }) {
  const W = 540, H = 340, pad = 34;
  const pts = spec.points;
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  if (spec.chosen) { xs.push(spec.chosen.x); ys.push(spec.chosen.y); }
  if (spec.medianX !== undefined) xs.push(spec.medianX);
  if (spec.medianY !== undefined) ys.push(spec.medianY);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const spanX = maxX - minX || 1, spanY = maxY - minY || 1;
  const X = (x: number) => pad + ((x - minX) / spanX) * (W - 2 * pad);
  const Y = (y: number) => H - pad - ((y - minY) / spanY) * (H - 2 * pad);
  const poly = (idx: number[]) => idx.map((i) => pts[i]).filter(Boolean).map((p) => `${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join(' ');
  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto h-auto w-full max-w-[620px]" role="img" aria-label={`${spec.label ?? 'Plane'} with ${pts.length} points`}>
        <rect x="1" y="1" width={W - 2} height={H - 2} rx="16" fill="rgba(255,255,255,0.018)" stroke="rgba(255,255,255,0.07)" />
        {Array.from({ length: 9 }, (_, i) => (
          <line key={`gx${i}`} x1={pad + (i / 8) * (W - 2 * pad)} y1={pad} x2={pad + (i / 8) * (W - 2 * pad)} y2={H - pad} stroke="rgba(255,255,255,0.04)" />
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <line key={`gy${i}`} x1={pad} y1={pad + (i / 6) * (H - 2 * pad)} x2={W - pad} y2={pad + (i / 6) * (H - 2 * pad)} stroke="rgba(255,255,255,0.04)" />
        ))}
        {spec.medianX !== undefined && (
          <line x1={X(spec.medianX)} y1={pad - 10} x2={X(spec.medianX)} y2={H - pad + 10} stroke="#7DD3FC" strokeWidth="1.5" strokeDasharray="6 5" />
        )}
        {spec.medianY !== undefined && (
          <line x1={pad - 10} y1={Y(spec.medianY)} x2={W - pad + 10} y2={Y(spec.medianY)} stroke="#FCD34D" strokeWidth="1.5" strokeDasharray="6 5" />
        )}
        {(spec.polygons ?? []).map((polyIdx, i) => (
          <polygon key={`poly${i}`} points={poly(polyIdx)} fill={`${VIZ_HEX[i % VIZ_HEX.length]}22`} stroke={VIZ_HEX[i % VIZ_HEX.length]} strokeWidth="1.6" strokeLinejoin="round" />
        ))}
        {spec.current && spec.current.length >= 3 && (
          <polygon points={poly(spec.current)} fill="rgba(200,245,96,0.13)" stroke="#C8F560" strokeWidth="2.4" strokeLinejoin="round" />
        )}
        {pts.map((p, i) => {
          const inCurrent = spec.current?.includes(i);
          const inAny = (spec.polygons ?? []).some((pp) => pp.includes(i));
          return (
            <g key={i}>
              <circle cx={X(p.x)} cy={Y(p.y)} r={inCurrent ? 6 : 4} fill={inCurrent ? '#C8F560' : inAny ? '#D9F99D' : '#94A3B8'} stroke="#0B100F" strokeWidth="1.2" />
              {p.label && (
                <text x={X(p.x)} y={Y(p.y) - 9} textAnchor="middle" fill={inCurrent ? '#EDFFC0' : '#A8B3B0'} fontSize="9.5" fontFamily="JetBrains Mono Variable, monospace">
                  {p.label}
                </text>
              )}
            </g>
          );
        })}
        {spec.chosen && (
          <g>
            <circle cx={X(spec.chosen.x)} cy={Y(spec.chosen.y)} r="10" fill="none" stroke="#C8F560" strokeWidth="2" />
            <circle cx={X(spec.chosen.x)} cy={Y(spec.chosen.y)} r="3" fill="#C8F560" />
            <text x={X(spec.chosen.x)} y={Y(spec.chosen.y) - 15} textAnchor="middle" fill="#EDFFC0" fontSize="10.5" fontFamily="JetBrains Mono Variable, monospace">
              ({spec.chosen.x}, {spec.chosen.y})
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

export function BookViz({ state }: VizProps) {
  const spec = state as ViewSpec;
  if (!spec || typeof spec !== 'object' || !('kind' in spec)) {
    return (
      <VizShell>
        <div className="flex min-h-[180px] items-center justify-center text-sm text-mist-500">No view data in this frame.</div>
      </VizShell>
    );
  }
  return (
    <VizShell>
      {spec.label && (
        <div className="mb-3 flex items-center justify-between gap-2">
          <VizLabel>{spec.label}</VizLabel>
        </div>
      )}
      <div className="py-1">
        {spec.kind === 'tokens' && <TokensView spec={spec} />}
        {spec.kind === 'numbers' && <NumbersView spec={spec} />}
        {spec.kind === 'bars' && <BarsView spec={spec} />}
        {spec.kind === 'grid' && <GridView spec={spec} />}
        {spec.kind === 'table' && <TableView spec={spec} />}
        {spec.kind === 'stack' && <StackView spec={spec} />}
        {spec.kind === 'pegs' && <PegsView spec={spec} />}
        {spec.kind === 'sets' && <SetsView spec={spec} />}
        {spec.kind === 'perm' && <PermView spec={spec} />}
        {spec.kind === 'pans' && <PansView spec={spec} />}
        {spec.kind === 'plane' && <PlaneView spec={spec} />}
      </div>
      <Stats stats={spec.stats} />
      {spec.note && <p className="mt-3.5 rounded-xl border border-white/[0.05] bg-white/[0.015] px-3 py-2 text-[11.5px] leading-relaxed text-mist-400">{spec.note}</p>}
    </VizShell>
  );
}

/** Registry of all 41 book visualizers (one shared spec-driven renderer). */
const BOOK_IDS = Array.from({ length: 41 }, (_, i) => 50 + i);
export const BOOK = Object.fromEntries(BOOK_IDS.map((id) => [id, BookViz as ComponentType<VizProps>])) as Record<number, ComponentType<VizProps>>;
