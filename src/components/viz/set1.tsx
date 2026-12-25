import type { ComponentType } from 'react';
import { cn } from '../ui';
import { EmptyViz, GridBox, Metric, Pill, VIZ_COLORS, VizLabel, VizShell } from './primitives';

type VizProps = { state: any; frame?: any };

function bits(s: number) {
  return (s & 15).toString(2).padStart(4, '0');
}
const RIVER_ENTITIES = [
  { bit: 8, short: 'M', name: 'Farmer' },
  { bit: 4, short: 'W', name: 'Wolf' },
  { bit: 2, short: 'G', name: 'Goat' },
  { bit: 1, short: 'C', name: 'Cabbage' },
];

function P1Viz({ state }: VizProps) {
  const cur: number = state.current ?? 0;
  const left = RIVER_ENTITIES.filter((e) => (cur & e.bit) === 0);
  const right = RIVER_ENTITIES.filter((e) => (cur & e.bit) !== 0);
  const attempt = state.attempt;
  const outcomeTone = attempt?.outcome === 'enqueued' ? 'acid' : attempt?.outcome === 'unsafe' ? 'warn' : 'muted';
  return (
    <div className="space-y-4">
      <VizShell>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <VizLabel>State {bits(cur)} · {cur}</VizLabel>
          {attempt ? (
            <Pill tone={outcomeTone as 'acid' | 'warn' | 'muted'}>
              try {attempt.label} → {attempt.next} · {attempt.outcome.replace('-', ' ')}
            </Pill>
          ) : (
            <Pill>{state.phase}</Pill>
          )}
        </div>
        <div className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-2 sm:gap-4">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3 sm:p-4">
            <VizLabel className="mb-3">Left bank</VizLabel>
            <div className="flex flex-wrap gap-2">
              {left.map((e) => (
                <span key={e.bit} className={cn('flex h-11 w-11 flex-col items-center justify-center rounded-xl border font-mono text-[11px] font-bold sm:h-12 sm:w-12', e.bit === 8 ? 'border-acid-300/50 bg-acid-300/15 text-acid-200' : 'border-white/10 bg-white/[0.05] text-mist-100')} title={e.name}>
                  {e.short}
                  <span className="text-[8px] font-normal opacity-70">{e.name}</span>
                </span>
              ))}
              {left.length === 0 && <span className="text-xs text-mist-600">empty</span>}
            </div>
          </div>
          <div className="flex flex-col items-center justify-center gap-1 px-1 text-mist-500">
            <span className="text-2xl">⇄</span>
            <span className="font-mono text-[9px] uppercase tracking-widest">river</span>
          </div>
          <div className="rounded-2xl border border-acid-300/20 bg-acid-300/[0.04] p-3 sm:p-4">
            <VizLabel className="mb-3">Right bank</VizLabel>
            <div className="flex flex-wrap gap-2">
              {right.map((e) => (
                <span key={e.bit} className={cn('flex h-11 w-11 flex-col items-center justify-center rounded-xl border font-mono text-[11px] font-bold sm:h-12 sm:w-12', e.bit === 8 ? 'border-acid-300/50 bg-acid-300/15 text-acid-200' : 'border-white/10 bg-white/[0.05] text-mist-100')} title={e.name}>
                  {e.short}
                  <span className="text-[8px] font-normal opacity-70">{e.name}</span>
                </span>
              ))}
              {right.length === 0 && <span className="text-xs text-mist-600">empty</span>}
            </div>
          </div>
        </div>
        {attempt && (
          <div className="mt-3 rounded-xl border border-white/[0.06] bg-ink-900/60 px-3 py-2 font-mono text-[11px] text-mist-300">
            {bits(cur)} <span className="text-acid-300">→</span> {bits(attempt.next)}{' '}
            <span className="text-mist-500">
              {!attempt.nextSafe ? 'unsafe: someone eats someone' : attempt.outcome === 'already-visited' ? 'already discovered' : attempt.outcome === 'enqueued' ? 'safe + new → enqueue' : 'passenger not on the farmer’s bank'}
            </span>
          </div>
        )}
      </VizShell>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="card-soft p-3.5">
          <VizLabel className="mb-2">BFS queue ({state.queue.length})</VizLabel>
          <div className="flex flex-wrap gap-1.5">
            {state.queue.length === 0 && <span className="text-xs text-mist-600">empty</span>}
            {state.queue.map((s: number, i: number) => (
              <span key={s} className={cn('rounded-lg border px-2 py-1 font-mono text-[11px]', i === 0 ? 'border-acid-300/40 bg-acid-300/10 text-acid-200' : 'border-white/10 bg-white/[0.03] text-mist-300')}>
                {bits(s)}
              </span>
            ))}
          </div>
        </div>
        <div className="card-soft p-3.5">
          <VizLabel className="mb-2">Discovered states ({state.visited.length}/16)</VizLabel>
          <div className="flex flex-wrap gap-1.5">
            {state.visited.map((s: number) => (
              <span key={s} className={cn('rounded-lg border px-2 py-1 font-mono text-[11px]', s === cur ? 'border-acid-300 bg-acid-300 text-ink-950' : 'border-white/10 bg-white/[0.03] text-mist-300')}>
                {bits(s)}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function P2Viz({ state }: VizProps) {
  const max = Math.max(...state.counts, 1);
  return (
    <div className="space-y-4">
      <VizShell>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <VizLabel>Glove drawer · pairs per colour</VizLabel>
          <Pill tone="muted">{state.phase}</Pill>
        </div>
        <div className="flex items-end gap-3 sm:gap-5">
          {state.counts.map((c: number, i: number) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex w-full max-w-[76px] flex-col-reverse gap-1">
                {Array.from({ length: c }, (_, j) => (
                  <span
                    key={j}
                    className={cn(
                      'h-4 w-full rounded-md border transition-all',
                      state.activeIndex === i
                        ? 'border-acid-300/60 bg-acid-300/70'
                        : state.phase === 'part-b' && c === state.minPairs
                          ? 'border-amber-300/40 bg-amber-300/25'
                          : 'border-white/10 bg-white/[0.08]',
                    )}
                  />
                ))}
              </div>
              <div className="text-center">
                <div className="font-mono text-sm text-mist-100">{c}</div>
                <div className="font-mono text-[9px] uppercase tracking-widest text-mist-500">colour {i + 1}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.05]">
          <div className="h-full rounded-full bg-acid-300/70 transition-all" style={{ width: `${(state.totalPairs / (state.counts.reduce((a: number, b: number) => a + b, 0) || max || 1)) * 100}%` }} />
        </div>
      </VizShell>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Metric label="totalPairs" value={state.totalPairs} />
        <Metric label="totalGloves" value={state.totalGloves} />
        <Metric label="minPairs" value={state.minPairs} />
        <Metric label="(a) / (b)" value={`${state.answerA ?? '…'} / ${state.answerB ?? '…'}`} tone={state.phase === 'done' ? 'acid' : 'default'} />
      </div>
    </div>
  );
}

function P3Viz({ state }: VizProps) {
  const n: number = state.n;
  const t: number = state.triangles;
  const altitudeCuts = Math.max(0, t - 2);
  return (
    <div className="space-y-4">
      <VizShell>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <VizLabel>Rectangle dissection · n = {n}</VizLabel>
          <div className="flex gap-1.5">
            <Pill tone={state.cut === 'diagonal' ? 'acid' : 'muted'}>diagonal</Pill>
            <Pill tone={state.cut === 'altitude' ? 'acid' : 'muted'}>altitude ×{altitudeCuts}</Pill>
          </div>
        </div>
        <svg viewBox="0 0 520 230" className="h-auto w-full" role="img" aria-label={`Rectangle cut into ${t} right triangles`}>
          <defs>
            <linearGradient id="p3-fill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#C8F560" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#C8F560" stopOpacity="0.04" />
            </linearGradient>
          </defs>
          <rect x="60" y="28" width="400" height="174" rx="6" fill="url(#p3-fill)" stroke="#C8F560" strokeOpacity="0.8" strokeWidth="2" />
          <line x1="60" y1="28" x2="460" y2="202" stroke="#C8F560" strokeWidth="2" />
          <line x1="60" y1="202" x2="460" y2="28" stroke="#C8F560" strokeOpacity={state.cut === 'altitude' ? 0.7 : 0.18} strokeDasharray="6 7" strokeWidth="1.4" />
          {altitudeCuts > 0 && (
            <>
              <line x1="60" y1="28" x2="140" y2="202" stroke="#7DD3FC" strokeWidth="1.4" strokeOpacity="0.75" />
              <line x1="460" y1="202" x2="380" y2="28" stroke="#7DD3FC" strokeWidth="1.4" strokeOpacity="0.55" />
            </>
          )}
          <text x="255" y="222" textAnchor="middle" fill="#87928A" fontSize="11" fontFamily="JetBrains Mono Variable, monospace">
            one region + {state.step} cut{state.step === 1 ? '' : 's'} → {t} right triangle{t === 1 ? '' : 's'}
          </text>
        </svg>
      </VizShell>
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: n }, (_, i) => (
          <span key={i} className={cn('flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 font-mono text-[11px] transition-all', i < t ? 'border-acid-300/40 bg-acid-300/15 text-acid-200' : 'border-white/[0.06] bg-white/[0.02] text-mist-600')}>
            △ {i + 1}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        <Metric label="Step" value={`${state.step} / ${n - 1}`} />
        <Metric label="Right triangles" value={t} tone="acid" />
        <Metric label="Cuts used" value={state.step} />
      </div>
    </div>
  );
}

function P4Viz({ state }: VizProps) {
  const dots = Array.from({ length: state.n }, (_, i) => i < state.soldiersCrossed);
  return (
    <div className="space-y-4">
      <VizShell>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <VizLabel>Staging bank → far bank</VizLabel>
          <Pill tone="muted">cycle {state.cycle} / {state.n}</Pill>
        </div>
        <div className="mb-4 flex h-9 items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 font-mono text-[11px] text-mist-400">
          <span>start bank · {state.soldiersLeft} waiting</span>
          <span className="text-mist-500">boat ⇄ ⇄ ⇄ ⇄</span>
          <span className="text-acid-200">far bank · {state.soldiersCrossed} crossed</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {dots.map((crossed, i) => (
            <span
              key={i}
              className={cn(
                'h-3.5 w-3.5 rounded-full border transition-all',
                crossed ? 'border-acid-300/60 bg-acid-300' : 'border-white/15 bg-white/[0.04]',
                i === state.soldiersCrossed - 1 && state.phase !== 'init' && 'ring-2 ring-acid-300/30 ring-offset-2 ring-offset-ink-950',
              )}
            />
          ))}
          {state.n > 160 && <span className="font-mono text-[11px] text-mist-500">+{state.n - 160} more</span>}
        </div>
      </VizShell>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Metric label="soldiersCrossed" value={state.soldiersCrossed} tone="acid" />
        <Metric label="soldiersLeft" value={state.soldiersLeft} />
        <Metric label="trips" value={state.trips} />
        <Metric label="trips = 4 × crossed" value={`${state.trips} = ${4 * state.soldiersCrossed}`} />
      </div>
    </div>
  );
}

function P5Viz({ state }: VizProps) {
  const mode = state.mode;
  const lineIndex = state.lineIndex;
  const original: number[][] = state.original ?? [
    [1, 2, 3, 4],
    [5, 6, 7, 8],
    [9, 10, 11, 12],
    [13, 14, 15, 16],
  ];
  const target: number[][] = state.target ?? original;
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          { title: 'Original 1..16', grid: original, kind: 'orig' as const },
          { title: 'Target', grid: target, kind: 'target' as const },
        ].map(({ title, grid, kind }) => (
          <VizShell key={kind} className="!p-3.5">
            <VizLabel className="mb-2.5">{title}</VizLabel>
            <div className="grid grid-cols-4 gap-1.5">
              {grid.flatMap((row, r) =>
                row.map((v, c) => {
                  const inLine = lineIndex >= 0 && lineIndex < 4 && (mode === 'rows' ? r === lineIndex : c === lineIndex);
                  const sorted = inLine && ((kind === 'orig' && state.sortedA) || (kind === 'target' && state.sortedB));
                  const rank = sorted ? (mode === 'rows' ? sorted.indexOf(v) : sorted.indexOf(v)) : -1;
                  return (
                    <div
                      key={`${r}-${c}`}
                      className={cn(
                        'flex h-10 items-center justify-center rounded-lg border font-mono text-[13px] transition-all',
                        inLine ? 'border-acid-300/50 bg-acid-300/15 text-acid-100' : 'border-white/[0.07] bg-white/[0.025] text-mist-300',
                      )}
                    >
                      {v}
                      {inLine && sorted && (
                        <span className="ml-1 text-[8px] text-acid-300/70">#{sorted.indexOf(v) + 1}</span>
                      )}
                    </div>
                  );
                }),
              )}
            </div>
          </VizShell>
        ))}
      </div>
      <VizShell className="!p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <VizLabel>{mode === 'rows' ? 'Row' : 'Column'} signatures (sorted list of sorted lines)</VizLabel>
          <div className="flex gap-1.5">
            <Pill tone={state.rowResult === undefined ? 'muted' : state.rowResult ? 'acid' : 'warn'}>rows {state.rowResult === undefined ? '—' : state.rowResult ? 'match' : 'differ'}</Pill>
            <Pill tone={state.colResult === undefined ? 'muted' : state.colResult ? 'acid' : 'warn'}>columns {state.colResult === undefined ? '—' : state.colResult ? 'match' : 'differ'}</Pill>
          </div>
        </div>
        {state.lineIndex < 4 && state.lineIndex >= 0 && (
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5 font-mono text-[11px] text-mist-300">
              <div className="mb-1 text-[9px] uppercase tracking-widest text-mist-500">Original line sorted</div>[{state.sortedA?.join(', ')}] <span className="text-mist-600">vs</span> [{state.sortedB?.join(', ')}] {state.match ? <span className="text-acid-300">✓ same multiset</span> : <span className="text-amber-300">✗ different</span>}
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5 font-mono text-[10px] leading-relaxed text-mist-400">
              <div className="mb-1 text-[9px] uppercase tracking-widest text-mist-500">Signatures collected</div>
              A: {state.listA?.length ? state.listA.join(' ') : '—'}
              <br />
              B: {state.listB?.length ? state.listB.join(' ') : '—'}
            </div>
          </div>
        )}
        {state.lineIndex === 4 && (
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5 font-mono text-[10px] leading-relaxed text-mist-300">
              <div className="mb-1 text-[9px] uppercase tracking-widest text-mist-500">Final signatures · original</div>
              {state.listA?.map((s: string) => <div key={s}>{s}</div>)}
            </div>
            <div className={cn('rounded-xl border p-2.5 font-mono text-[10px] leading-relaxed', state.match ? 'border-acid-300/20 bg-acid-300/[0.05] text-acid-100' : 'border-amber-300/20 bg-amber-300/[0.05] text-amber-100')}>
              <div className="mb-1 text-[9px] uppercase tracking-widest opacity-60">Final signatures · target</div>
              {state.listB?.map((s: string) => <div key={s}>{s}</div>)}
            </div>
          </div>
        )}
      </VizShell>
    </div>
  );
}

const HAND_LABELS = ['Thumb', 'First', 'Middle', 'Ring', 'Little'];
const CYCLE_LABELS = ['First*', 'Thumb', 'First', 'Middle', 'Ring', 'Little', 'Ring', 'Middle'];
function P6Viz({ state }: VizProps) {
  const pos: number = state.pos;
  const dir: number = state.dir;
  const target: number = state.n;
  return (
    <div className="space-y-4">
      <VizShell>
        <div className="mb-3 flex items-center justify-between gap-2">
          <VizLabel>Hand · pos {pos} · direction {dir === 1 ? '→' : '←'}</VizLabel>
          <Pill tone="acid">c = {state.c}</Pill>
        </div>
        <div className="flex items-end justify-center gap-2 sm:gap-3">
          {HAND_LABELS.map((label, i) => {
            const active = i === pos && state.c > 0;
            const boundary = i === 0 || i === 4;
            return (
              <div key={label} className="flex flex-1 flex-col items-center gap-2">
                <div className={cn('font-mono text-[10px]', active ? 'text-acid-200' : 'text-mist-600')}>{active ? (i === 0 ? '1 · bounce' : i === 4 ? '5 · bounce' : '●') : ''}</div>
                <div
                  className={cn(
                    'flex w-full max-w-[62px] items-center justify-center rounded-t-2xl border transition-all duration-300',
                    active ? 'h-28 border-acid-300/60 bg-acid-300/20 shadow-[0_0_30px_-8px_rgba(200,245,96,0.55)]' : boundary ? 'h-20 border-white/10 bg-white/[0.04]' : 'h-24 border-white/[0.07] bg-white/[0.025]',
                  )}
                >
                  <span className={cn('font-mono text-[10px]', active ? 'text-acid-100' : 'text-mist-500')}>{i + 1}</span>
                </div>
                <div className={cn('text-center font-mono text-[9px] uppercase tracking-wider', active ? 'text-acid-200' : 'text-mist-500')}>{label}</div>
              </div>
            );
          })}
        </div>
        <div className="mt-3 text-center font-mono text-[11px] text-mist-500">
          {state.phase === 'init' ? 'count 1 = thumb' : `count ${state.c + 1} = ${HAND_LABELS[pos]} · ${dir === 1 ? 'moving right' : 'moving back left'}`}
        </div>
      </VizShell>
      <div className="card-soft p-3.5">
        <VizLabel className="mb-2">Cycle table indexed by n mod 8</VizLabel>
        <div className="grid grid-cols-8 gap-1">
          {CYCLE_LABELS.map((l, i) => (
            <div key={i} className={cn('rounded-lg border px-1 py-1.5 text-center', i === target % 8 ? 'border-acid-300/50 bg-acid-300/15 text-acid-100' : 'border-white/[0.06] bg-white/[0.02] text-mist-500')}>
              <div className="font-mono text-[11px]">{i}</div>
              <div className="truncate text-[8px] uppercase tracking-wide opacity-75">{l}</div>
            </div>
          ))}
        </div>
        <div className="mt-2.5 font-mono text-[11px] text-mist-400">
          n = {target} → {target} mod 8 = {target % 8} → cycle[{target % 8}] = <span className="text-acid-200">{CYCLE_LABELS[target % 8]}</span>
        </div>
      </div>
    </div>
  );
}

const P7_IDS = [1, 2, 5, 10];
function P7Viz({ state }: VizProps) {
  const times: number[] = state.times;
  const n = times.length;
  const torch = state.torch;
  const cur = state.state;
  const finite = (state.dist as number[]).map((d, s) => ({ s, d })).filter((x) => Number.isFinite(x.d));
  const settled: number[] = state.settled ?? [];
  const sortedHeap = [...(state.pq as [number, number][])].sort((a, b) => a[0] - b[0]);
  return (
    <div className="space-y-4">
      <VizShell>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <VizLabel>Bridge & torch</VizLabel>
          <div className="flex gap-1.5">
            <Pill tone={state.phase === 'goal' || state.phase === 'path' || state.phase === 'done' ? 'acid' : 'muted'}>{state.phase}</Pill>
            <Pill tone="sky">dist {Number.isFinite(state.cost) ? state.cost : '∞'} min</Pill>
          </div>
        </div>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
          {[0, 1].map((side) => (
            <div key={side} className={cn(side === 0 ? '' : 'order-3', 'rounded-2xl border p-3', torch === side ? 'border-acid-300/30 bg-acid-300/[0.05]' : 'border-white/[0.06] bg-white/[0.02]')}>
              <div className="mb-2 flex items-center justify-between gap-2">
                <VizLabel>{side === 0 ? 'Start bank' : 'Far bank'}</VizLabel>
                {torch === side && <span className="text-[13px]" title="torch">🔥</span>}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {times.map((t, i) => {
                  const bit = 1 << i;
                  const isFar = (side === 1) === Boolean(cur & bit);
                  if (!isFar) return null;
                  return (
                    <span key={i} className="flex h-9 items-center gap-1 rounded-xl border border-white/10 bg-white/[0.05] px-2.5 font-mono text-[11px] text-mist-100">
                      P{i + 1}<span className="text-mist-500">·</span><span className="text-acid-200">{t}m</span>
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="order-2 flex flex-col items-center text-mist-500">
            <span className="font-mono text-[9px] uppercase tracking-widest">state</span>
            <span className="font-mono text-sm text-mist-200">{cur.toString(2).padStart(n + 1, '0')}</span>
            <span className="my-1 h-px w-10 bg-white/15" />
            <span className="text-lg">☾</span>
          </div>
        </div>
        {state.attempt && (
          <div className={cn('mt-3 rounded-xl border px-3 py-2 font-mono text-[11px]', state.attempt.accepted ? 'border-acid-300/25 bg-acid-300/[0.06] text-acid-100' : 'border-white/[0.07] bg-white/[0.02] text-mist-400')}>
            {state.attempt.kind === 'pair' ? `pair (${state.attempt.persons.map((p: number) => `P${p + 1}`).join(', ')})` : `P${state.attempt.persons[0] + 1}`} → next state {state.attempt.next} · cost +{state.attempt.nextCost} = {state.attempt.nextCost + state.cost}{' '}
            <span className={state.attempt.accepted ? 'text-acid-300' : 'text-mist-500'}>{state.attempt.accepted ? 'relaxed ✓' : 'not improved'}</span>
          </div>
        )}
      </VizShell>
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="card-soft p-3.5">
          <VizLabel className="mb-2">Min-heap priority queue ({sortedHeap.length})</VizLabel>
          <div className="flex max-h-28 flex-wrap gap-1.5 overflow-auto">
            {sortedHeap.length === 0 && <span className="text-xs text-mist-600">empty</span>}
            {sortedHeap.slice(0, 24).map(([cost, s], i) => (
              <span key={`${s}-${i}`} className={cn('rounded-lg border px-2 py-1 font-mono text-[10px]', s === cur ? 'border-acid-300/50 bg-acid-300/15 text-acid-100' : 'border-white/10 bg-white/[0.03] text-mist-300')}>
                ({cost}, {s}){settled.includes(s) && <span className="ml-1 text-mist-600">stale</span>}
              </span>
            ))}
          </div>
        </div>
        <div className="card-soft p-3.5">
          <VizLabel className="mb-2">Distances ({finite.length} reached / {state.dist.length} states)</VizLabel>
          <div className="flex max-h-28 flex-wrap gap-1.5 overflow-auto">
            {finite.slice(0, 48).map(({ s, d }) => (
              <span key={s} className={cn('rounded-lg border px-2 py-1 font-mono text-[10px]', s === state.goalState ? 'border-acid-300/40 text-acid-100' : 'border-white/10 text-mist-300', settled.includes(s) ? 'bg-acid-300/10' : 'bg-white/[0.02]')}>
                {s.toString(2).padStart(n + 1, '0')} : {d}
              </span>
            ))}
          </div>
        </div>
      </div>
      {state.pathSteps && (
        <div className="card-soft p-3.5">
          <VizLabel className="mb-2">Shortest plan</VizLabel>
          <ol className="space-y-1.5">
            {state.pathSteps.map((p: any, i: number) => (
              <li key={i} className={cn('flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 font-mono text-[11px]', i <= (state.pathIndex ?? 0) ? 'bg-acid-300/[0.08] text-acid-100' : 'text-mist-500')}>
                <span>{i + 1}. {p.move}</span>
                <span className="opacity-70">{p.cost} min</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

function P8Viz({ state }: VizProps) {
  const n: number = state.n;
  const rem: number = state.piecesRemaining;
  const total = n;
  const shown = Math.min(total, 48);
  const remainingShown = Math.min(rem, shown);
  // When there are more sections than slots, show a proportional bar plus representative tiles.
  return (
    <div className="space-y-4">
      <VizShell>
        <div className="mb-3 flex items-center justify-between gap-2">
          <VizLabel>Jigsaw sections on the table</VizLabel>
          <Pill tone={state.phase === 'done' ? 'acid' : 'muted'}>{state.phase}</Pill>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {Array.from({ length: shown }, (_, i) => (
            <span
              key={i}
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-lg border text-[11px] transition-all duration-500',
                i < remainingShown ? 'border-white/15 bg-white/[0.07] text-mist-200' : 'border-dashed border-white/[0.05] bg-transparent text-mist-700',
                i === remainingShown - 1 && rem > 1 && 'border-acid-300/60 bg-acid-300/15 text-acid-100',
              )}
            >
              {i < remainingShown ? '▧' : ''}
            </span>
          ))}
        </div>
        {n > shown && <div className="mt-2 font-mono text-[10px] text-mist-500">Showing {shown} of {n} sections · each join removes exactly one</div>}
      </VizShell>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Metric label="piecesRemaining" value={rem} tone={rem === 1 ? 'acid' : 'default'} />
        <Metric label="numberOfMoves" value={state.numberOfMoves} />
        <Metric label="Invariant: remaining + moves" value={rem + state.numberOfMoves} />
        <Metric label="Target n − 1" value={n - 1} />
      </div>
    </div>
  );
}

function P9Viz({ state }: VizProps) {
  const n: number = state.n;
  const phase: string = state.phase;
  const cellClass = (r: number, c: number) => {
    if (phase === 'gauss-pair' && ((r === state.pairR && c === state.pairC) || (r === state.pairC && c === state.pairR))) return 'border-acid-300/60 bg-acid-300/20 text-acid-50';
    if (phase === 'gauss-diag' && r === c) return 'border-sky-300/50 bg-sky-300/15 text-sky-50';
    if ((phase === 'row' || phase === 'row-total') && r === state.rowIndex) return 'border-acid-300/50 bg-acid-300/15 text-acid-50';
    if ((phase === 'direct' || phase === 'done') && state.directR !== undefined && r === state.directR && c === state.directC) return 'border-acid-300/60 bg-acid-300/20 text-acid-50';
    return 'border-white/[0.06] bg-white/[0.025] text-mist-300';
  };
  const stats: { label: string; value: string | number; tone?: 'acid' }[] = [];
  if (['gauss-pair', 'gauss-diag', 'gauss-total', 'init'].includes(phase)) {
    stats.push({ label: 'Gauss off-diagonal', value: state.gaussOffDiagonal ?? 0 });
    if (state.gaussDiag !== undefined) stats.push({ label: 'Gauss diagonal', value: state.gaussDiag });
    if (state.gaussTotal !== undefined) stats.push({ label: 'Gauss total', value: state.gaussTotal, tone: 'acid' });
  }
  if (['row', 'row-total'].includes(phase)) {
    stats.push({ label: 'firstRow', value: state.firstRow ?? '…' });
    stats.push({ label: 'row index', value: state.rowIndex ?? 0 });
    stats.push({ label: 'rowSum', value: state.rowSum ?? '…' });
    if (state.rowTotal !== undefined) stats.push({ label: 'Row-method total', value: state.rowTotal, tone: 'acid' });
  }
  if (phase === 'direct') {
    stats.push({ label: 'Direct cell value', value: state.directValue ?? '…' });
    stats.push({ label: 'directTotal', value: state.directTotal ?? 0 });
  }
  if (['direct', 'done'].includes(phase)) {
    if (state.directSum !== undefined) stats.push({ label: 'Direct total', value: state.directSum, tone: 'acid' });
    if (state.rowTotal !== undefined) stats.push({ label: 'Row total', value: state.rowTotal });
    if (state.gaussTotal !== undefined) stats.push({ label: 'Gauss total', value: state.gaussTotal });
  }
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <VizShell className="!p-3.5">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <VizLabel>Table · cell (r,c) = r + c + 1</VizLabel>
          <Pill tone="muted">{n} × {n}</Pill>
        </div>
        <div className="overflow-auto">
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${n}, minmax(30px, 1fr))` }}>
            {Array.from({ length: n * n }, (_, k) => {
              const r = Math.floor(k / n);
              const c = k % n;
              return (
                <div key={k} className={cn('flex aspect-square min-h-[28px] items-center justify-center rounded-lg border font-mono text-[11px] transition-all', cellClass(r, c))}>
                  {r + c + 1}
                </div>
              );
            })}
          </div>
        </div>
        <div className="mt-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 font-mono text-[11px] leading-relaxed text-mist-400">
          {phase === 'gauss-pair' && state.pairSum !== undefined && (
            <>pair ({state.pairR + 1},{state.pairC + 1}) + ({state.pairC + 1},{state.pairR + 1}) = {state.pairR + state.pairC + 2} + {state.pairR + state.pairC + 2} = <span className="text-acid-200">{state.pairSum}</span></>
          )}
          {phase === 'row' && <>Row {state.rowIndex + 1}: first entry {state.rowIndex + 1}, row sum = <span className="text-acid-200">{state.rowSum}</span></>}
          {phase === 'row-total' && <>Σ rows = <span className="text-acid-200">{state.rowTotal}</span></>}
          {phase === 'gauss-total' && <>Gauss = formula <span className="text-acid-200">{state.gaussFormula}</span></>}
          {phase === 'direct' && <>Adding cell ({state.directR + 1},{state.directC + 1}) = {state.directValue} → total {state.directTotal}</>}
          {phase === 'done' && <>All three methods agree: <span className="text-acid-200">{state.gaussTotal} = {state.rowTotal} = {state.directSum}</span></>}
        </div>
      </VizShell>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2.5">
          {stats.map((s) => (
            <Metric key={s.label} label={s.label} value={s.value} tone={s.tone} />
          ))}
        </div>
        <div className="card-soft space-y-2 p-3.5 font-mono text-[11px] leading-relaxed text-mist-400">
          <VizLabel>Three routes to the same sum</VizLabel>
          <div className={cn('flex items-center justify-between rounded-lg px-2.5 py-2', state.gaussTotal !== undefined ? 'bg-acid-300/[0.07] text-acid-100' : 'text-mist-600')}>
            <span>Gauss pairing</span><span>{state.gaussTotal ?? '…'}</span>
          </div>
          <div className={cn('flex items-center justify-between rounded-lg px-2.5 py-2', state.rowTotal !== undefined ? 'bg-acid-300/[0.07] text-acid-100' : 'text-mist-600')}>
            <span>Row formula</span><span>{state.rowTotal ?? '…'}</span>
          </div>
          <div className={cn('flex items-center justify-between rounded-lg px-2.5 py-2', state.directSum !== undefined ? 'bg-acid-300/[0.07] text-acid-100' : 'text-mist-600')}>
            <span>Direct double loop</span><span>{state.directSum ?? '…'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function P10Viz({ state }: VizProps) {
  const weights: number[] = state.weights ?? [];
  const left: number[] = state.left ?? [];
  const right: number[] = state.right ?? [];
  const outcome = state.outcome;
  const coins = weights.length ? weights : new Array(8).fill(10);
  const tilt = outcome === 'left' ? -1 : outcome === 'right' ? 1 : 0;
  return (
    <div className="space-y-4">
      <VizShell>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <VizLabel>Balance scale · 8 coins, one lighter</VizLabel>
          <Pill tone="muted">test #{state.fakeIndex + 1} · weighing {state.weighingNo || '—'}</Pill>
        </div>
        <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2 sm:gap-4">
          <div className={cn('rounded-2xl border p-3 transition-transform duration-500', outcome === 'left' ? 'border-amber-300/40 bg-amber-300/[0.06]' : 'border-white/[0.07] bg-white/[0.02]')} style={{ transform: `translateY(${tilt * -6}px) rotate(${tilt * -2}deg)` }}>
            <VizLabel className="mb-2">Left pan</VizLabel>
            <div className="flex flex-wrap gap-1.5">
              {left.map((i) => (
                <span key={i} className={cn('flex h-8 w-8 items-center justify-center rounded-full border font-mono text-[11px]', coins[i] < 10 ? 'border-amber-300/60 bg-amber-300/20 text-amber-100' : 'border-white/15 bg-white/[0.06] text-mist-200')}>{i + 1}</span>
              ))}
              {left.length === 0 && <span className="text-xs text-mist-600">—</span>}
            </div>
          </div>
          <div className="flex flex-col items-center pb-1 text-mist-500">
            <span className="font-mono text-[10px]">{outcome === 'equal' ? '=' : outcome === 'left' ? '<' : outcome === 'right' ? '>' : '?'}</span>
            <span className="text-2xl leading-none">⚖</span>
          </div>
          <div className={cn('rounded-2xl border p-3 transition-transform duration-500', outcome === 'right' ? 'border-amber-300/40 bg-amber-300/[0.06]' : 'border-white/[0.07] bg-white/[0.02]')} style={{ transform: `translateY(${tilt * 6}px) rotate(${tilt * 2}deg)` }}>
            <VizLabel className="mb-2">Right pan</VizLabel>
            <div className="flex flex-wrap gap-1.5">
              {right.map((i) => (
                <span key={i} className={cn('flex h-8 w-8 items-center justify-center rounded-full border font-mono text-[11px]', coins[i] < 10 ? 'border-amber-300/60 bg-amber-300/20 text-amber-100' : 'border-white/15 bg-white/[0.06] text-mist-200')}>{i + 1}</span>
              ))}
              {right.length === 0 && <span className="text-xs text-mist-600">—</span>}
            </div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {coins.map((w, i) => (
            <span key={i} className={cn('flex h-8 items-center gap-1 rounded-full border px-2.5 font-mono text-[11px]', state.found === i ? 'border-acid-300/60 bg-acid-300/20 text-acid-100' : w < 10 ? 'border-amber-300/30 bg-amber-300/[0.07] text-amber-100' : 'border-white/[0.07] bg-white/[0.025] text-mist-400')}>
              #{i + 1}<span className="text-[9px] opacity-65">{w}g</span>
            </span>
          ))}
        </div>
        {state.phase === 'summary' && (
          <div className="mt-3 rounded-xl border border-acid-300/25 bg-acid-300/[0.06] px-3 py-2 font-mono text-[11px] text-acid-100">
            All {state.runs.length} run{state.runs.length === 1 ? '' : 's'} resolved in {state.maxWeighings} weighings → minimum guaranteed = {state.maxWeighings}
          </div>
        )}
      </VizShell>
      <div className="card-soft p-3.5">
        <VizLabel className="mb-2">Runs ({state.runs.length})</VizLabel>
        {state.runs.length === 0 ? (
          <span className="text-xs text-mist-600">No completed run yet.</span>
        ) : (
          <div className="grid gap-1.5 sm:grid-cols-2">
            {state.runs.map((r: any) => (
              <div key={r.fake} className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-1.5 font-mono text-[11px]">
                <span className="text-mist-400">Fake #{r.fake + 1}</span>
                <span className={r.found === r.fake ? 'text-acid-200' : 'text-amber-300'}>found #{r.found + 1} in {r.weighings}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export const SET1: Record<number, ComponentType<VizProps>> = {
  1: P1Viz,
  2: P2Viz,
  3: P3Viz,
  4: P4Viz,
  5: P5Viz,
  6: P6Viz,
  7: P7Viz,
  8: P8Viz,
  9: P9Viz,
  10: P10Viz,
};

export { EmptyViz, GridBox, VIZ_COLORS };
