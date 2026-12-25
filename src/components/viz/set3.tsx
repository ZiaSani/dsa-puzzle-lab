import type { ComponentType } from 'react';
import { cn } from '../ui';
import { Metric, Pill, VIZ_COLORS, VizLabel, VizShell } from './primitives';

type VizProps = { state: any; frame?: any };

function P21Viz({ state }: VizProps) {
  const current = state.current;
  const results: any[] = state.results ?? [];
  const n: number = current?.n ?? 0;
  const kind: string | undefined = current?.kind;
  const k: number | undefined = current?.k;
  const size = 220;
  const m = 16;
  const inner = size - m * 2;
  return (
    <div className="space-y-4">
      <VizShell>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <VizLabel>Square dissection · n = {state.phase === 'init' ? '…' : n}</VizLabel>
          <Pill tone={current ? (current.possible ? 'acid' : 'warn') : 'muted'}>{current ? (current.possible ? `POSSIBLE · ${kind}` : 'IMPOSSIBLE') : 'ready'}</Pill>
        </div>
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center sm:gap-7">
          <div className="flex h-[240px] w-[240px] items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.015]">
            {!current && <span className="font-mono text-[11px] text-mist-600">example n = 7</span>}
            {current && !current.possible && (
              <div className="flex flex-col items-center gap-2 text-rose-200">
                <span className="font-display text-5xl font-semibold">✕</span>
                <span className="font-mono text-[11px]">2, 3 and 5 are impossible</span>
              </div>
            )}
            {current && kind === 'one' && (
              <div className="flex h-[190px] w-[190px] items-center justify-center rounded-lg border-2 border-acid-300 bg-acid-300/20 font-mono text-sm text-acid-100">1 square</div>
            )}
            {current && kind === 'even' && k !== undefined && (
              <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Square dissected into ${n} squares`}>
                {Array.from({ length: k - 1 }, (_, i) => (
                  <rect key={`r${i}`} x={m + k * (inner / k)} y={m + i * (inner / k)} width={inner / k} height={inner / k} fill="rgba(125,211,252,0.25)" stroke="#7DD3FC" strokeWidth="1.2" />
                ))}
                {Array.from({ length: k }, (_, j) => (
                  <rect key={`b${j}`} x={m + j * (inner / k)} y={m + (k - 1) * (inner / k)} width={inner / k} height={inner / k} fill="rgba(200,245,96,0.3)" stroke="#C8F560" strokeWidth="1.2" />
                ))}
                <rect x={m} y={m} width={(k - 1) * (inner / k)} height={(k - 1) * (inner / k)} fill="rgba(200,245,96,0.13)" stroke="#C8F560" strokeWidth="2" />
                <text x={m + ((k - 1) * inner) / k / 2} y={m + ((k - 1) * inner) / k / 2 + 4} textAnchor="middle" fill="#EDFFC0" fontSize="11" fontFamily="JetBrains Mono Variable, monospace">
                  {(k - 1) / k} × {(k - 1) / k}
                </text>
              </svg>
            )}
            {current && kind === 'odd' && (
              <div className="flex flex-col items-center gap-3">
                <div className="flex h-[160px] w-[160px] items-center justify-center rounded-xl border-2 border-white/15 bg-white/[0.03] font-mono text-[11px] text-mist-300">
                  dissect into {n - 3}
                </div>
                <div className="flex items-center gap-2 font-mono text-[10px] text-acid-200">
                  <span className="flex h-8 w-8 items-center justify-center rounded-md border border-acid-300 bg-acid-300/20">◱</span>
                  corner square → 4: {n - 3} − 1 + 4 = {n}
                </div>
              </div>
            )}
          </div>
          <div className="w-full max-w-[360px] space-y-2">
            {current ? (
              <>
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3 text-[13px] leading-relaxed text-mist-200">{current.text}</div>
                <div className="grid grid-cols-2 gap-2">
                  <Metric label="Rule" value={kind === 'impossible' ? 'exception' : kind === 'one' ? 'trivial' : kind === 'even' ? 'even 2k' : 'odd ≥ 7'} />
                  <Metric label="Count" value={n} tone="acid" />
                </div>
              </>
            ) : (
              <div className="font-mono text-[11px] leading-relaxed text-mist-500">Three exceptional values 2, 3, 5 are impossible. Every even n is built from a big square in one corner and 2k − 1 small squares; every odd n ≥ 7 splits one corner square of an (n − 3) dissection into four.</div>
            )}
          </div>
        </div>
      </VizShell>
      <div className="flex flex-wrap gap-1.5">
        {results.map((r) => (
          <span key={r.n} className={cn('inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px]', r.possible ? 'border-acid-300/25 bg-acid-300/[0.06] text-acid-100' : 'border-rose-300/25 bg-rose-300/[0.06] text-rose-200')}>
            n = {r.n} <span className="opacity-70">{r.possible ? '✓' : '✕'}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function P22Viz({ state }: VizProps) {
  const beat: boolean[][] = state.beat;
  const order: number[] = state.order;
  const newOrder: number[] | undefined = state.newOrder;
  const doneTeams: number[] = state.doneTeams ?? [];
  const checks: any[] = state.checks ?? [];
  const pos: number = state.pos;
  const scanning = state.phase === 'scan';
  const inserted = state.phase === 'insert';
  const chain: string | undefined = state.chain;
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <VizShell className="!p-3.5">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <VizLabel>Beat matrix · beat[i][j] = i defeats j</VizLabel>
          <Pill tone="muted">{state.t > 0 ? `inserting T${state.t + 1}` : 'start'}</Pill>
        </div>
        <div className="mx-auto grid max-w-[320px] gap-1" style={{ gridTemplateColumns: '28px repeat(5, minmax(0,1fr))' }}>
          <span />
          {[1, 2, 3, 4, 5].map((t) => (
            <span key={t} className={cn('text-center font-mono text-[10px]', state.t === t && (scanning || inserted) ? 'text-acid-200' : 'text-mist-500')}>T{t}</span>
          ))}
          {beat.flatMap((row, i) => [
            <span key={`h${i}`} className={cn('flex items-center justify-center font-mono text-[10px]', state.t === i + 1 && (scanning || inserted) ? 'text-acid-200' : 'text-mist-500')}>T{i + 1}</span>,
            ...row.map((v, j) => {
              const inScanRow = scanning && i === state.t && j === pos;
              const inWin = scanning && i === state.t && j === pos && v;
              return (
                <span
                  key={`${i}-${j}`}
                  className={cn(
                    'flex aspect-square items-center justify-center rounded-lg border font-mono text-[11px] transition-all',
                    i === j
                      ? 'border-white/[0.03] bg-transparent text-mist-700'
                      : v
                        ? 'border-acid-300/20 bg-acid-300/[0.08] text-acid-100'
                        : 'border-white/[0.05] bg-white/[0.015] text-mist-600',
                    inScanRow && (inWin ? '!border-acid-300 !bg-acid-300 !text-ink-950' : '!border-sky-300/60 !bg-sky-300/15 !text-sky-100'),
                  )}
                >
                  {i === j ? '–' : v ? 'W' : '·'}
                </span>
              );
            }),
          ])}
        </div>
        <div className="mt-2.5 text-center font-mono text-[10px] text-mist-500">W = row team beats column team · · = loses</div>
      </VizShell>
      <div className="space-y-3">
        <div className="card-soft p-3.5">
          <VizLabel className="mb-2">Incremental ordering {inserted ? '(after insertion)' : ''}</VizLabel>
          <div className="flex flex-wrap items-center gap-1.5">
            {(inserted && newOrder ? newOrder : order).map((team, i) => {
              const isNew = inserted && state.t - 1 === team;
              return (
                <span key={team} className="inline-flex items-center gap-1.5">
                  {i > 0 && <span className={cn('font-mono text-[11px]', (inserted ? newOrder?.[i - 1] : order[i - 1]) !== undefined && beat[(inserted ? newOrder?.[i - 1] : order[i - 1]) as number][team] ? 'text-acid-300' : 'text-amber-300')}>›</span>}
                  <span className={cn('flex h-9 min-w-[42px] items-center justify-center rounded-xl border font-mono text-[11px]', isNew ? 'border-acid-300 bg-acid-300 text-ink-950' : doneTeams.includes(team) || inserted ? 'border-white/12 bg-white/[0.05] text-mist-100' : 'border-white/[0.07] bg-white/[0.02] text-mist-300')}>
                    T{team + 1}
                  </span>
                </span>
              );
            })}
            {order.length === 0 && !inserted && <span className="text-xs text-mist-600">Start with T1 alone.</span>}
          </div>
          {scanning && (
            <div className="mt-3 space-y-1.5">
              <div className="font-mono text-[10px] uppercase tracking-widest text-mist-500">Comparing T{state.t + 1} against each team in order</div>
              <div className="flex flex-wrap gap-1.5">
                {order.map((team, idx) => {
                  const c = checks[idx];
                  return (
                    <span key={team} className={cn('rounded-lg border px-2 py-1 font-mono text-[10px]', idx === pos ? 'border-sky-300/60 bg-sky-300/15 text-sky-100' : c ? (c.tBeats ? 'border-acid-300/30 bg-acid-300/[0.08] text-acid-100' : 'border-white/[0.07] text-mist-400') : 'border-white/[0.05] text-mist-600')}>
                      {idx === pos ? '▸ ' : ''}T{state.t + 1} vs T{team + 1}: {c ? (c.tBeats ? 'wins → insert before' : 'loses → keep scanning') : '…'}
                    </span>
                  );
                })}
                {checks.length === order.length && <span className="rounded-lg border border-acid-300/30 bg-acid-300/[0.08] px-2 py-1 font-mono text-[10px] text-acid-100">beats none → append at end</span>}
              </div>
            </div>
          )}
          {inserted && (
            <div className="mt-3 rounded-xl border border-acid-300/25 bg-acid-300/[0.06] px-3 py-2 font-mono text-[11px] text-acid-100">
              ✓ Invariant preserved: every adjacent pair in the new order is a win (T{state.t} is inserted before the first team it beats, or at the end).
            </div>
          )}
        </div>
        {(state.phase === 'final' || state.phase === 'done') && chain && (
          <div className="card-soft p-3.5">
            <VizLabel className="mb-2">Final Hamiltonian path</VizLabel>
            <div className="font-display text-xl font-semibold tracking-tight text-acid-200">{chain}</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {(state.chainLinks ?? []).map((ok: boolean, i: number) => (
                <span key={i} className={cn('rounded-md border px-1.5 py-0.5 font-mono text-[9px]', ok ? 'border-acid-300/30 text-acid-200' : 'border-amber-300/40 text-amber-200')}>{ok ? 'win ✓' : 'not a win'}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function P23Viz({ state }: VizProps) {
  const seq: string[] = state.sequence;
  const initial: string[] = state.initial ?? [];
  const left: number = state.left;
  const right: number = state.right;
  const phase: string = state.phase;
  const activeL = phase === 'left-walk' || phase === 'swap';
  const activeR = phase === 'right-walk' || phase === 'swap';
  const Flag = ({ kind, small = false }: { kind: string; small?: boolean }) => (
    <span className={cn('inline-flex items-center justify-center rounded-lg border font-mono font-bold', small ? 'h-6 w-6 text-[9px]' : 'h-10 w-10 text-[13px]', kind === 'W' ? 'border-white/25 bg-white/[0.14] text-white' : 'border-rose-300/40 bg-rose-400/25 text-rose-100')}>{kind}</span>
  );
  return (
    <div className="space-y-4">
      <VizShell>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <VizLabel>Flags · W = white, R = red</VizLabel>
          <div className="flex gap-1.5">
            <Pill tone="muted">left {left} · right {right}</Pill>
            <Pill tone="sky">swaps {state.swaps}</Pill>
          </div>
        </div>
        <div className="mb-4">
          <div className="mb-1.5 font-mono text-[9px] uppercase tracking-widest text-mist-600">initial</div>
          <div className="flex flex-wrap gap-1.5">{initial.map((f, i) => <Flag key={i} kind={f} small />)}</div>
        </div>
        <div>
          <div className="mb-1.5 font-mono text-[9px] uppercase tracking-widest text-mist-600">current · invariant: positions &lt; left are W, positions &gt; right are R</div>
          <div className="flex flex-wrap gap-1.5">
            {seq.map((f, i) => {
              const isL = i === left;
              const isR = i === right;
              const inLeftZone = i < left;
              const inRightZone = i > right;
              return (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div className="flex h-4 items-center gap-0.5 font-mono text-[9px]">
                    {isL && activeL && <span className="text-acid-300">L↓</span>}
                    {isR && activeR && <span className="text-sky-300">R↓</span>}
                  </div>
                  <span className={cn('inline-flex h-10 w-10 items-center justify-center rounded-lg border font-mono text-[13px] font-bold transition-all duration-300', f === 'W' ? 'border-white/25 bg-white/[0.14] text-white' : 'border-rose-300/40 bg-rose-400/25 text-rose-100', inLeftZone && 'ring-1 ring-acid-300/50', inRightZone && 'ring-1 ring-sky-300/40', isL && activeL && 'ring-2 ring-acid-300 ring-offset-2 ring-offset-ink-950', isR && activeR && 'ring-2 ring-sky-300 ring-offset-2 ring-offset-ink-950', isL && isR && 'ring-2 ring-acid-300 ring-offset-2 ring-offset-ink-950')}>{f}</span>
                  <span className="font-mono text-[9px] text-mist-600">{i}</span>
                </div>
              );
            })}
          </div>
        </div>
        {phase === 'done' && (
          <div className="mt-3 rounded-xl border border-acid-300/25 bg-acid-300/[0.06] px-3 py-2 font-mono text-[11px] text-acid-100">
            Sorted! {state.swaps} swap{state.swaps === 1 ? '' : 's'} executed by the Java two-pointer loop. This count is not claimed to be minimal.
          </div>
        )}
      </VizShell>
      <div className="grid grid-cols-3 gap-2.5">
        <Metric label="left" value={left} />
        <Metric label="right" value={right} />
        <Metric label="swaps executed" value={state.swaps} tone="acid" />
      </div>
    </div>
  );
}

function P24Viz({ state }: VizProps) {
  const n: number = state.n;
  const active: string = state.active;
  const boards: { key: string; label: string; data?: number[][]; colors?: number | null; color: string }[] = [
    { key: 'knight', label: '(a) Knight', data: state.knight, colors: state.minColors.knight, color: 'Parity (r+c) mod 2' },
    { key: 'bishop', label: '(b) Bishop', data: state.bishop, colors: state.minColors.bishop, color: 'Column index' },
    { key: 'king', label: '(c) King', data: state.king, colors: state.minColors.king, color: '(r mod 2)·2 + c mod 2' },
    { key: 'rook', label: '(d) Rook', data: state.rook, colors: state.minColors.rook, color: '((c − r + n) mod n) + 1' },
  ];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {boards.map((b) => (
          <Pill key={b.key} tone={active === b.key ? 'acid' : b.data ? 'default' : 'muted'}>
            {b.label.split(' ')[0]} {b.label.split(' ')[1]} {b.colors ?? '…'}
          </Pill>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {boards.map((b) => {
          const cell = Math.min(26, Math.floor(270 / Math.max(n, 5)));
          return (
            <VizShell key={b.key} className={cn('!p-3.5 transition-all', active === b.key && 'ring-1 ring-acid-300/40', !b.data && 'opacity-70')}>
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="font-display text-sm font-semibold text-mist-100">{b.label}</div>
                  <div className="font-mono text-[9px] text-mist-500">{b.color}</div>
                </div>
                <Pill tone={b.data ? 'acid' : 'muted'}>{b.colors ?? '…'} colour{b.colors === 1 ? '' : 's'}</Pill>
              </div>
              {b.data ? (
                <div className="mx-auto grid w-fit gap-[3px]" style={{ gridTemplateColumns: `repeat(${n}, ${cell}px)` }}>
                  {b.data.flatMap((row, r) =>
                    row.map((v, c) => {
                      const scanning = b.key === 'rook' && active === 'rook' && state.rookRow === r && state.rookCol === c;
                      return (
                        <div
                          key={`${r}-${c}`}
                          className={cn(
                            'flex items-center justify-center rounded-[5px] border font-mono text-[9px] font-semibold transition-all',
                            v <= 0 ? 'border-dashed border-white/[0.07] bg-white/[0.015] text-mist-700' : VIZ_COLORS[(v - 1) % VIZ_COLORS.length],
                            scanning && 'ring-2 ring-sky-300 ring-offset-1 ring-offset-ink-950',
                          )}
                          style={{ width: cell, height: cell }}
                        >
                          {v > 0 ? v : ''}
                        </div>
                      );
                    }),
                  )}
                </div>
              ) : (
                <div className="flex h-[120px] items-center justify-center rounded-xl border border-dashed border-white/[0.07] font-mono text-[11px] text-mist-600">not computed yet</div>
              )}
            </VizShell>
          );
        })}
      </div>
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-[12px] leading-relaxed text-mist-400">
        {state.message}
      </div>
    </div>
  );
}

function P25Viz({ state }: VizProps) {
  const scientists: any[] = state.scientists;
  const events: any[] = state.events ?? [];
  const alive: number[] = state.alive ?? [];
  const minY = Math.min(...scientists.map((s) => s.birth));
  const maxY = Math.max(...scientists.map((s) => s.death));
  const span = Math.max(1, maxY - minY);
  const x = (year: number) => ((year - minY) / span) * 100;
  const evIdx: number = state.eventIndex ?? -1;
  const peak = state.max > 0 && state.peakEnd > state.peakStart;
  const eventWindow = events.map((e, i) => ({ ...e, i })).filter((e) => Math.abs(e.i - Math.max(0, evIdx)) <= 3);
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
      <VizShell className="!p-3.5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <VizLabel>Lifespan timeline · alive at once: {state.current}</VizLabel>
          <div className="flex gap-1.5">
            <Pill tone="acid">max {state.max}</Pill>
            {peak && <Pill tone="sky">peak ({state.peakStart}, {state.peakEnd})</Pill>}
          </div>
        </div>
        <div className="relative ml-[126px] mr-2 h-5 border-b border-white/[0.07] font-mono text-[9px] text-mist-600">
          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <span key={t} className="absolute top-0 -translate-x-1/2" style={{ left: `${t * 100}%` }}>{Math.round(minY + t * span)}</span>
          ))}
        </div>
        <div className="relative space-y-1.5 pt-2">
          {peak && (
            <div className="pointer-events-none absolute bottom-0 top-0 z-0 rounded-md border border-acid-300/25 bg-acid-300/[0.07]" style={{ left: `calc(126px + (100% - 134px) * ${x(state.peakStart) / 100})`, width: `calc((100% - 134px) * ${Math.max(0.5, x(state.peakEnd) - x(state.peakStart)) / 100})` }} />
          )}
          {scientists.map((s, i) => {
            const isAlive = alive.includes(i);
            const isEventWho = state.event?.who === i;
            return (
              <div key={i} className="relative z-10 flex items-center gap-2">
                <div className={cn('w-[116px] flex-none truncate text-right font-mono text-[10px]', isAlive ? 'text-acid-200' : 'text-mist-500')} title={s.name}>{s.name}</div>
                <div className="relative h-6 flex-1 rounded-md bg-white/[0.025]">
                  <div
                    className={cn('absolute top-1/2 flex h-4 -translate-y-1/2 items-center overflow-hidden rounded-full border px-1.5 font-mono text-[8px] transition-all duration-300', isAlive ? 'border-acid-300/50 bg-acid-300/25 text-acid-50' : isEventWho ? 'border-sky-300/50 bg-sky-300/15 text-sky-100' : 'border-white/10 bg-white/[0.06] text-mist-500')}
                    style={{ left: `${x(s.birth)}%`, width: `${Math.max(2, x(s.death) - x(s.birth))}%` }}
                    title={`${s.name}: ${s.birth}–${s.death}`}
                  >
                    <span className="truncate">{s.birth}–{s.death}</span>
                  </div>
                </div>
              </div>
            );
          })}
          {peak && (
            <div className="relative z-10 mt-1 h-4">
              <div className="absolute top-0 -translate-x-1/2 whitespace-nowrap rounded-full bg-acid-300 px-2 py-0.5 font-mono text-[9px] font-semibold text-ink-950" style={{ left: `calc((100% - 134px) * ${(x(state.peakStart) + x(state.peakEnd)) / 200} / 100)` }}>
                {state.max} alive · ({state.peakStart}, {state.peakEnd})
              </div>
            </div>
          )}
        </div>
      </VizShell>
      <div className="space-y-3">
        <div className="grid grid-cols-3 gap-2.5">
          <Metric label="current" value={state.current} />
          <Metric label="max" value={state.max} tone="acid" />
          <Metric label="peak window" value={peak ? `${state.peakStart}–${state.peakEnd}` : '…'} />
        </div>
        <div className="card-soft p-3.5">
          <VizLabel className="mb-2">Event sweep · deaths before births in the same year</VizLabel>
          <div className="max-h-[230px] space-y-1 overflow-auto pr-1">
            {(evIdx < 0 ? events.slice(0, 8) : eventWindow).map((e: any) => (
              <div key={e.i} className={cn('flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 font-mono text-[10px]', e.i === evIdx ? 'border-acid-300/40 bg-acid-300/[0.08] text-acid-100' : e.i < evIdx ? 'border-white/[0.05] text-mist-500' : 'border-white/[0.05] text-mist-400')}>
                <span>{e.year}</span>
                <span className={e.type === 1 ? 'text-acid-300' : 'text-rose-300'}>{e.type === 1 ? '+1 birth' : '−1 death'}</span>
                <span className="max-w-[120px] truncate text-right text-mist-400">{e.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function P26Viz({ state }: VizProps) {
  const word: string = state.word;
  const active: any = state.active;
  const terms: any[] = state.terms ?? [];
  const rank: number = state.rank;
  const total: number = state.total;
  const pool: string[] = state.pool ?? [];
  const currentI: number = state.i ?? -1;
  const lastTerm = terms.length ? terms[terms.length - 1] : undefined;
  return (
    <div className="space-y-4">
      <VizShell>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <VizLabel>{'Word → sorted pool → Lehmer-rank blocks'}</VizLabel>
          <div className="flex gap-1.5">
            <Pill tone="muted">rank {rank} / {total}</Pill>
            <Pill tone="acid">{state.phase}</Pill>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {word.split('').map((ch, i) => {
            const done = i <= currentI;
            const isActive = active && active.i === i;
            return (
              <div key={i} className="flex flex-col items-center gap-1">
                <span className={cn('flex h-11 w-11 items-center justify-center rounded-xl border font-display text-lg font-semibold transition-all', isActive ? 'border-acid-300 bg-acid-300 text-ink-950' : done ? 'border-acid-300/30 bg-acid-300/[0.08] text-acid-100' : 'border-white/10 bg-white/[0.025] text-mist-300')}>{ch}</span>
                <span className="font-mono text-[9px] text-mist-600">i={i}</span>
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 font-mono text-[10px] text-mist-500">
          <span>remaining pool</span>
          {pool.length === 0 ? <span className="rounded-md border border-white/[0.06] px-2 py-1 text-mist-600">empty</span> : pool.map((ch) => <span key={ch} className="flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-white/[0.04] text-mist-200">{ch}</span>)}
        </div>
      </VizShell>
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="card-soft overflow-hidden">
          <div className="grid grid-cols-[32px_1fr_58px_70px_70px] gap-2 border-b border-white/[0.06] px-3 py-2 font-mono text-[9px] uppercase tracking-widest text-mist-500">
            <span>i</span><span>letter · pool</span><span>idx</span><span>idx × fact</span><span className="text-right">rank</span>
          </div>
          {terms.length === 0 && <div className="px-3 py-4 font-mono text-[11px] text-mist-600">Rank starts at 1. Each letter adds (# smaller remaining letters) × (remaining − 1)!.</div>}
          {terms.map((t) => (
            <div key={t.i} className={cn('grid grid-cols-[32px_1fr_58px_70px_70px] items-center gap-2 border-b border-white/[0.04] px-3 py-2 font-mono text-[11px] last:border-0', active && active.i === t.i ? 'bg-acid-300/[0.07] text-acid-100' : 'text-mist-300')}>
              <span className="text-mist-500">{t.i}</span>
              <span className="truncate"><span className="text-mist-100">{t.ch}</span> <span className="text-mist-600">[{t.poolBefore.join('')}]</span></span>
              <span>{t.idx}</span>
              <span>{t.idx}×{t.factArg}! = +{t.added}</span>
              <span className="text-right text-acid-200">{t.rankAfter}</span>
            </div>
          ))}
        </div>
        <div className="space-y-3">
          {active && (
            <div className="rounded-2xl border border-acid-300/25 bg-acid-300/[0.06] p-3.5 font-mono text-[11px] leading-relaxed text-acid-100">
              <div className="mb-1 text-[9px] uppercase tracking-widest text-acid-300/70">Now</div>
              {active.ch}: {active.idx} smaller in [{active.poolBefore.join(', ')}] × {active.factArg}! = {active.idx} × {active.factor} = <span className="font-semibold">+{active.added}</span>
              <div className="mt-1 text-mist-300">rank {active.rankBefore} + {active.added} = <span className="text-acid-200">{active.rankAfter}</span></div>
            </div>
          )}
          <div className="card-soft p-3.5">
            <div className="mb-2 flex items-center justify-between font-mono text-[10px] text-mist-500"><span>Rank progress</span><span>{rank} / {total}</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
              <div className="h-full rounded-full bg-gradient-to-r from-acid-400 to-acid-200 transition-all duration-500" style={{ width: `${Math.min(100, (rank / total) * 100)}%` }} />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              <Metric label="total k!" value={total} />
              <Metric label="following" value={state.following} />
              <Metric label="check" value={state.finalRank ?? rank} tone="acid" />
            </div>
            {lastTerm && state.phase === 'done' && <div className="mt-2.5 font-mono text-[10px] leading-relaxed text-mist-500">{total} − {state.following} = {state.finalRank} = rank ✓ (independent lexicographic count {state.bruteRank})</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

const P27_EDGES: [number, number][] = (() => {
  const adj = [
    [1, 4, 5], [0, 2, 7], [1, 3, 9], [2, 4, 11], [0, 3, 13], [0, 6, 14], [5, 7, 15], [1, 6, 8], [7, 9, 16], [2, 8, 10],
    [9, 11, 17], [3, 10, 12], [11, 13, 18], [4, 12, 14], [5, 13, 19], [6, 16, 19], [8, 15, 17], [10, 16, 18], [12, 17, 19], [14, 15, 18],
  ];
  const out: [number, number][] = [];
  adj.forEach((ns, i) => ns.forEach((j) => { if (i < j) out.push([i, j]); }));
  return out;
})();
const P27_POS: [number, number][] = Array.from({ length: 20 }, (_, i) => {
  const angle = (Math.PI * 2 * i) / 20 - Math.PI / 2;
  const r = i % 2 === 0 ? 150 : 104;
  return [230 + r * Math.cos(angle), 180 + r * Math.sin(angle)];
});

function P27Viz({ state }: VizProps) {
  const path: number[] = state.path ?? [];
  const visited: boolean[] = state.visited ?? [];
  const pathSet = new Set(path);
  const pathEdges = new Set<string>();
  for (let i = 1; i < path.length; i++) {
    const a = Math.min(path[i - 1], path[i]);
    const b = Math.max(path[i - 1], path[i]);
    pathEdges.add(`${a}-${b}`);
  }
  const closing = state.closed && path.length === 20 ? `${Math.min(path[19], path[0])}-${Math.max(path[19], path[0])}` : null;
  const phaseTone: Record<string, 'acid' | 'warn' | 'sky' | 'muted'> = { init: 'muted', place: 'sky', close: 'sky', backtrack: 'warn', 'dead-end': 'warn', found: 'acid', done: 'acid' };
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
      <VizShell className="!p-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
          <VizLabel>Dodecahedral graph · 20 vertices, 30 edges</VizLabel>
          <div className="flex gap-1.5">
            <Pill tone={phaseTone[state.phase] ?? 'muted'}>{state.phase}</Pill>
            <Pill tone="muted">calls {state.calls}</Pill>
          </div>
        </div>
        <svg viewBox="0 0 460 360" className="h-auto w-full" role="img" aria-label="Dodecahedron graph with DFS path">
          {P27_EDGES.map(([a, b]) => {
            const k = `${a}-${b}`;
            const onPath = pathEdges.has(k) || closing === k;
            return <line key={k} x1={P27_POS[a][0]} y1={P27_POS[a][1]} x2={P27_POS[b][0]} y2={P27_POS[b][1]} stroke={onPath ? '#C8F560' : 'rgba(255,255,255,0.14)'} strokeWidth={onPath ? 2.6 : 1.2} strokeLinecap="round" />;
          })}
          {P27_POS.map(([x, y], i) => {
            const inPath = pathSet.has(i);
            const isCurrent = state.current === i;
            const isNext = state.next === i;
            return (
              <g key={i}>
                <circle cx={x} cy={y} r={isCurrent ? 8 : 6.5} fill={isCurrent ? '#7DD3FC' : isNext ? '#FCD34D' : inPath ? '#C8F560' : visited[i] ? 'rgba(200,245,96,0.25)' : '#1A201D'} stroke={inPath ? '#C8F560' : 'rgba(255,255,255,0.25)'} strokeWidth={1.2} />
                <text x={x} y={y - 11} textAnchor="middle" fill={inPath ? '#EEF2ED' : '#87928A'} fontSize="9" fontFamily="JetBrains Mono Variable, monospace">{i}</text>
              </g>
            );
          })}
        </svg>
      </VizShell>
      <div className="space-y-3">
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5">
          <VizLabel className="mb-2">Current partial path · level {state.level} / 20</VizLabel>
          <div className="flex flex-wrap gap-1">
            {path.length === 0 && <span className="font-mono text-[11px] text-mist-600">path = [0]</span>}
            {path.map((v, i) => (
              <span key={i} className="inline-flex items-center gap-1">
                {i > 0 && <span className="text-[10px] text-mist-600">→</span>}
                <span className={cn('flex h-7 min-w-7 items-center justify-center rounded-lg border px-1.5 font-mono text-[11px]', v === state.current ? 'border-sky-300/60 bg-sky-300/15 text-sky-100' : 'border-acid-300/30 bg-acid-300/[0.08] text-acid-100')}>{v}</span>
              </span>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5 font-mono text-[11px] leading-relaxed text-mist-400">
          <div className="mb-1 text-[9px] uppercase tracking-widest text-mist-500">DFS log</div>
          {state.message}
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          <Metric label="level" value={state.level} />
          <Metric label="calls" value={state.calls} tone="acid" />
          <Metric label="found" value={state.found ? 'yes' : '…'} tone={state.found ? 'acid' : 'default'} />
        </div>
      </div>
    </div>
  );
}

function P28Viz({ state }: VizProps) {
  const maxV: number = state.maxV;
  const edges: [number, number][] = state.edges ?? [];
  const visited: boolean[] = state.visited ?? [];
  const trail: number[] = state.trail ?? [];
  const stack: number[] = state.stack ?? [];
  const deg: number[] = state.deg ?? [];
  const odds: number[] = state.odds ?? [];
  const W = 400;
  const H = 330;
  const pos = Array.from({ length: maxV + 1 }, (_, v) => {
    if (v === 0) return [0, 0];
    const angle = (Math.PI * 2 * (v - 1)) / maxV - Math.PI / 2;
    return [W / 2 + 136 * Math.cos(angle), H / 2 + 124 * Math.sin(angle)];
  });
  const inStack = new Set(stack);
  const inTrail = new Set(trail);
  const cur = state.current;
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
      <VizShell className="!p-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
          <VizLabel>Figure {state.label} · {maxV} vertices · {edges.length} edges</VizLabel>
          <Pill tone={state.feasible ? (state.odds.length === 2 ? 'sky' : 'acid') : 'warn'}>
            {state.odds.length === 0 ? 'Euler circuit' : state.odds.length === 2 ? `Euler path · odds [${odds.join(', ')}]` : `${odds.length} odd vertices · impossible`}
          </Pill>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Figure ${state.label}`}>
          {edges.map(([a, b], id) => {
            const used = Boolean(visited[id]);
            return (
              <line key={id} x1={pos[a][0]} y1={pos[a][1]} x2={pos[b][0]} y2={pos[b][1]} stroke={used ? '#C8F560' : 'rgba(255,255,255,0.15)'} strokeWidth={used ? 2.4 : 1.2} strokeLinecap="round" />
            );
          })}
          {Array.from({ length: maxV }, (_, i) => i + 1).map((v) => {
            const [x, y] = pos[v];
            const odd = odds.includes(v);
            const isCur = cur === v;
            const isStack = inStack.has(v);
            const isTrail = inTrail.has(v);
            return (
              <g key={v}>
                <circle cx={x} cy={y} r={isCur ? 10 : 8} fill={isCur ? '#7DD3FC' : isStack ? 'rgba(200,245,96,0.35)' : isTrail ? 'rgba(200,245,96,0.14)' : '#141917'} stroke={odd ? '#FCD34D' : isCur ? '#7DD3FC' : 'rgba(255,255,255,0.25)'} strokeWidth={odd ? 2 : 1.2} />
                <text x={x} y={y - 13} textAnchor="middle" fill={odd ? '#FCD34D' : '#AEB8B0'} fontSize="9.5" fontFamily="JetBrains Mono Variable, monospace">{v}</text>
              </g>
            );
          })}
        </svg>
        <div className="mt-1 flex flex-wrap justify-center gap-3 font-mono text-[10px] text-mist-500">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full border border-amber-300" /> odd degree</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-sky-300" /> current top</span>
          <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 bg-acid-300" /> used edge</span>
        </div>
      </VizShell>
      <div className="space-y-3">
        <div className="card-soft p-3.5">
          <VizLabel className="mb-2">Hierholzer stack ({stack.length})</VizLabel>
          <div className="flex flex-wrap gap-1">
            {stack.length === 0 && <span className="font-mono text-[11px] text-mist-600">empty</span>}
            {stack.map((v, i) => <span key={i} className={cn('flex h-7 min-w-7 items-center justify-center rounded-lg border px-1.5 font-mono text-[11px]', i === stack.length - 1 ? 'border-sky-300/60 bg-sky-300/15 text-sky-100' : 'border-white/10 bg-white/[0.03] text-mist-300')}>{v}</span>)}
          </div>
        </div>
        <div className="card-soft p-3.5">
          <VizLabel className="mb-2">Trail so far ({trail.length} vertices)</VizLabel>
          <div className="flex max-h-24 flex-wrap gap-1 overflow-auto">
            {trail.length === 0 && <span className="font-mono text-[11px] text-mist-600">empty</span>}
            {trail.map((v, i) => <span key={i} className="flex h-6 min-w-6 items-center justify-center rounded-md border border-acid-300/25 bg-acid-300/[0.07] px-1 font-mono text-[10px] text-acid-100">{v}</span>)}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          <Metric label="edges used" value={`${visited.filter(Boolean).length} / ${edges.length}`} />
          <Metric label="odd vertices" value={odds.length ? `[${odds.join(', ')}]` : 'none'} tone={odds.length === 0 || odds.length === 2 ? 'default' : 'warn'} />
          <Metric label="action" value={state.action ?? '—'} />
        </div>
        {state.results && state.results.length > 0 && (
          <div className="card-soft p-3.5">
            <VizLabel className="mb-2">Completed figures</VizLabel>
            <div className="space-y-1.5">
              {state.results.map((r: any) => (
                <div key={r.label} className="flex items-center justify-between gap-2 font-mono text-[10px]">
                  <span className="text-mist-400">Figure {r.label}</span>
                  <span className={r.feasible ? 'text-acid-200' : 'text-amber-200'}>{r.feasible ? `${r.type} · ${r.trail.length - 1} edges` : 'impossible'}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function P29Viz({ state }: VizProps) {
  const solutions: number[][] = state.solutions ?? [];
  const [last] = solutions.slice(-1);
  // The final "search complete" snapshot no longer holds a partial grid; show the last square found instead of empty cells.
  const showLast = state.phase === 'done' && Boolean(last);
  const g: number[] = showLast ? last : (state.g ?? new Array(9).fill(0));
  const idx: number = state.idx ?? 0;
  const sums: any = state.sums;
  const rowOk = (r: number) => sums && sums.rows?.[r] === 15;
  const colOk = (c: number) => sums && sums.cols?.[c] === 15;
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <VizShell className="!p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <VizLabel>{showLast ? 'Last solution found' : 'Magic square in progress'} · row-major fill</VizLabel>
          <div className="flex gap-1.5">
            <Pill tone={state.phase === 'solution' ? 'acid' : 'muted'}>{state.phase}</Pill>
            <Pill tone="muted">call {state.calls.toLocaleString('en-US')}</Pill>
          </div>
        </div>
        <div className="mx-auto grid max-w-[300px] grid-cols-3 gap-2">
          {g.map((v, i) => {
            const r = Math.floor(i / 3);
            const c = i % 3;
            const isNext = state.phase === 'enter' && i === idx;
            const isLast = state.phase === 'enter' && i === idx - 1;
            const rOk = sums && rowOk(r);
            const cOk = sums && colOk(c);
            const diagOk = sums && i % 4 === 0 && (sums.diag1 === 15 || sums.diag2 === 15);
            return (
              <div key={i} className="flex flex-col items-center gap-1">
                <div
                  className={cn(
                    'flex aspect-square w-full items-center justify-center rounded-2xl border font-display text-2xl font-semibold transition-all duration-200',
                    i === 4 ? 'border-sky-300/25' : 'border-white/[0.07]',
                    isNext ? 'border-acid-300 bg-acid-300/20 text-acid-50 ring-2 ring-acid-300/40' : v > 0 ? 'bg-white/[0.055] text-mist-100' : 'bg-white/[0.015] text-mist-700',
                    (rOk || cOk || diagOk) && v > 0 && 'border-acid-300/40',
                    state.phase === 'solution' && 'border-acid-300 bg-acid-300/25 text-acid-50',
                    showLast && v > 0 && 'border-acid-300/40 bg-acid-300/[0.08] text-acid-50',
                    isLast && state.phase === 'enter' && 'ring-1 ring-sky-300/50',
                  )}
                >
                  {v > 0 ? v : '·'}
                </div>
                {sums && (
                  <span className={cn('font-mono text-[9px]', rowOk(r) || colOk(c) ? 'text-acid-300' : 'text-amber-300/80')}>
                    {r === 0 || c === 0 ? '' : ''}{c === 2 ? `row ${sums.rows[r]}` : `c${sums.cols[c]}`}
                  </span>
                )}
              </div>
            );
          })}
        </div>
        {sums && (
          <div className="mt-3 flex justify-center gap-2 font-mono text-[10px]">
            {[['row 1', sums.rows[0]], ['row 2', sums.rows[1]], ['row 3', sums.rows[2]], ['diag', sums.diag1], ['anti', sums.diag2]].map(([l, v]) => (
              <span key={String(l)} className={cn('rounded-md border px-2 py-1', v === 15 ? 'border-acid-300/30 bg-acid-300/[0.07] text-acid-200' : 'border-amber-300/25 bg-amber-300/[0.05] text-amber-200/80')}>{l} {v === 15 ? '✓' : v}</span>
            ))}
          </div>
        )}
        {!sums && <div className="mt-3 text-center font-mono text-[10px] text-mist-600">A line sum is only checked at a leaf (idx = 9).</div>}
      </VizShell>
      <div className="space-y-3">
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5 font-mono text-[11px] leading-relaxed text-mist-400">
          <div className="mb-1 text-[9px] uppercase tracking-widest text-mist-500">Search log</div>
          {state.message ?? `Fill cell ${idx}: try unused values 1..9${idx === 4 ? ' (only 5 is allowed at the centre)' : ''}.`}
        </div>
        <div className="card-soft p-3.5">
          <div className="mb-2 flex items-center justify-between gap-2"><VizLabel>Found solutions</VizLabel><Pill tone="acid">{solutions.length} / 8</Pill></div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4">
            {solutions.map((s, i) => (
              <div key={i} className={cn('grid grid-cols-3 gap-[2px] rounded-lg border p-1', i === solutions.length - 1 && state.event === 'leaf-solution' ? 'border-acid-300/60 bg-acid-300/[0.08]' : 'border-white/[0.06] bg-white/[0.015]')}>
                {s.map((v, j) => <span key={j} className="flex aspect-square items-center justify-center rounded-[3px] bg-white/[0.05] font-mono text-[8px] text-mist-200">{v}</span>)}
              </div>
            ))}
            {Array.from({ length: Math.max(0, 8 - solutions.length) }, (_, i) => (
              <div key={`e${i}`} className="flex aspect-square items-center justify-center rounded-lg border border-dashed border-white/[0.06] font-mono text-[9px] text-mist-700">—</div>
            ))}
          </div>
          {last && <div className="mt-2 font-mono text-[9px] text-mist-600">Last found: [{last.slice(0, 3).join(' ')} | {last.slice(3, 6).join(' ')} | {last.slice(6, 9).join(' ')}]</div>}
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          <Metric label="calls (exact)" value={state.calls.toLocaleString('en-US')} tone="acid" />
          <Metric label="solutions" value={solutions.length} />
          <Metric label="trace" value="sampled" />
        </div>
      </div>
    </div>
  );
}

function P30Viz({ state }: VizProps) {
  const n: number = state.n;
  const history: any[] = state.history ?? [];
  const last = history[history.length - 1];
  return (
    <div className="space-y-4">
      <VizShell>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <VizLabel>Longest piece after each round · start {n}</VizLabel>
          <div className="flex gap-1.5">
            <Pill tone="muted">round {state.cuts}</Pill>
            {state.phase === 'done' && <Pill tone="acid">all unit pieces</Pill>}
          </div>
        </div>
        <div className="flex h-12 w-full overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]">
          {Array.from({ length: Math.min(Math.max(1, state.cuts + 1), 31) }, (_, i) => {
            const w = 100 / Math.min(Math.max(1, state.cuts + 1), 31);
            return <div key={i} className={cn('h-full border-r border-ink-950/60 transition-all', i < state.cuts ? 'bg-acid-300/70' : i === state.cuts ? 'bg-sky-300/60' : 'bg-white/[0.03]')} style={{ width: `${w}%` }} title={`piece group ${i + 1}`} />;
          })}
        </div>
        <div className="mt-2 flex justify-between font-mono text-[10px] text-mist-500">
          <span>after {state.cuts} cut{state.cuts === 1 ? '' : 's'}: up to 2^{state.cuts} pieces</span>
          <span>longest remaining: <span className="text-acid-200">{Math.max(state.longest, 1)}</span>{state.phase === 'init' ? '' : ' (unit)'}</span>
        </div>
        {last && (
          <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
            <div className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-center font-mono text-[12px] text-mist-200">{last.from}</div>
            <span className="text-mist-500">→</span>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-acid-300/40 bg-acid-300/15 px-3 py-2 text-center font-mono text-[12px] text-acid-100">⌈L/2⌉ = {last.p1}</div>
              <div className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-center font-mono text-[12px] text-mist-400">⌊L/2⌋ = {last.p2}</div>
            </div>
          </div>
        )}
      </VizShell>
      <div className="card-soft p-3.5">
        <VizLabel className="mb-2">Following the longer half</VizLabel>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="flex h-8 items-center rounded-lg border border-white/10 bg-white/[0.04] px-2.5 font-mono text-[11px] text-mist-200">{n}</span>
          {history.map((c) => (
            <span key={c.cut} className="inline-flex items-center gap-1.5">
              <span className="text-mist-600">→</span>
              <span className={cn('flex h-8 flex-col items-center justify-center rounded-lg border px-2.5 font-mono text-[11px] leading-none', c.p1 > 1 ? 'border-acid-300/35 bg-acid-300/[0.09] text-acid-100' : 'border-acid-300/60 bg-acid-300 text-ink-950')} title={`cut ${c.cut}: ${c.from} → ${c.p1}, ${c.p2}`}>
                {c.p1}
                <span className={cn('mt-0.5 text-[8px]', c.p1 > 1 ? 'text-mist-500' : 'text-ink-950/60')}>cut {c.cut}</span>
              </span>
            </span>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Metric label="simulation cuts" value={state.cuts} tone="acid" />
        <Metric label="ceil(log2 n)" value={state.phase === 'init' ? '…' : state.formula} />
        <Metric label="longest piece" value={state.phase === 'init' ? n : Math.max(state.longest, 1)} />
        <Metric label="pieces after cuts" value={state.cuts > 0 ? Math.pow(2, state.cuts) : 1} />
      </div>
    </div>
  );
}

export const SET3: Record<number, ComponentType<VizProps>> = {
  21: P21Viz,
  22: P22Viz,
  23: P23Viz,
  24: P24Viz,
  25: P25Viz,
  26: P26Viz,
  27: P27Viz,
  28: P28Viz,
  29: P29Viz,
  30: P30Viz,
};
