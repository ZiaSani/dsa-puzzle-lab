import type { ComponentType } from 'react';
import { cn } from '../ui';
import { Metric, Pill, VIZ_COLORS, VizLabel, VizShell } from './primitives';

type VizProps = { state: any; frame?: any };

function P11Viz({ state }: VizProps) {
  const stacks: number = state.stacks;
  const results: any[] = state.results ?? [];
  const fs: number | undefined = state.fs;
  return (
    <div className="space-y-4">
      <VizShell>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <VizLabel>One weighing · {stacks} stacks, sample 1…{stacks} coins</VizLabel>
          <div className="flex gap-1.5">
            <Pill tone="muted">expected {state.expected}g</Pill>
            {state.measured !== undefined && <Pill tone="sky">measured {state.measured}g</Pill>}
          </div>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          {Array.from({ length: stacks }, (_, i) => {
            const s = i + 1;
            const isFake = fs === s;
            return (
              <div key={s} className={cn('flex min-w-[42px] flex-1 flex-col items-center gap-1.5 rounded-xl border px-1.5 pb-2 pt-2 transition-all', isFake ? 'border-amber-300/50 bg-amber-300/[0.07]' : 'border-white/[0.06] bg-white/[0.02]')}>
                <div className="flex w-full flex-col-reverse items-center gap-[3px]">
                  {Array.from({ length: s }, (_, k) => (
                    <span key={k} className={cn('h-1.5 w-5 rounded-full', isFake && k < s ? 'bg-amber-300/80' : 'bg-white/20')} />
                  ))}
                </div>
                <div className="text-center font-mono text-[10px] leading-tight text-mist-400">
                  <div className="text-mist-200">#{s}</div>
                  <div>{s}c</div>
                  <div className={isFake ? 'text-amber-200' : 'text-mist-600'}>{s * (isFake ? state.fake : state.genuine)}g</div>
                </div>
              </div>
            );
          })}
        </div>
        {state.measured !== undefined && (
          <div className="mt-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 font-mono text-[11px] text-mist-300">
            id = ({state.measured} − {state.expected}) ÷ ({state.fake} − {state.genuine}) = {state.difference} ÷ {state.delta} = <span className="text-acid-200">{state.id}</span>
          </div>
        )}
      </VizShell>
      <div className={cn('grid gap-2', stacks > 8 ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2 sm:grid-cols-3')}>
        {results.map((r) => (
          <div key={r.fs} className={cn('rounded-xl border px-3 py-2 font-mono text-[11px]', r.id === r.fs ? 'border-acid-300/25 bg-acid-300/[0.05] text-acid-100' : 'border-amber-300/30 bg-amber-300/[0.05] text-amber-100')}>
            <div className="flex justify-between"><span>fake stack #{r.fs}</span><span>{r.measured}g</span></div>
            <div className="mt-1 text-mist-400">→ identified <span className={r.id === r.fs ? 'text-acid-200' : 'text-amber-300'}>#{r.id}</span>{r.id === r.fs ? ' ✓' : ' ✗'}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function P12Viz({ state }: VizProps) {
  const board: number[][] = state.board;
  const attempted: number[][] = state.attempted ?? [];
  const conflict: number[][] = state.conflict ?? [];
  const key = (r: number, c: number) => `${r},${c}`;
  const attemptedSet = new Set(attempted.map(([r, c]) => key(r, c)));
  const conflictSet = new Set(conflict.map(([r, c]) => key(r, c)));
  const EVENT_TONE: Record<string, 'acid' | 'warn' | 'sky' | 'muted'> = { init: 'muted', enter: 'sky', place: 'acid', reject: 'warn', backtrack: 'warn', complete: 'acid', fail: 'warn', done: 'acid' };
  return (
    <div className="space-y-4">
      <VizShell className="!p-3.5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <VizLabel>8 × 8 board · no four cells forming a 2 × 2 square</VizLabel>
          <div className="flex flex-wrap gap-1.5">
            <Pill tone={EVENT_TONE[state.event] ?? 'muted'}>{state.event}</Pill>
            <Pill tone="muted">call {state.calls}</Pill>
            <Pill tone="muted">domino #{state.id}</Pill>
          </div>
        </div>
        <div className="mx-auto grid max-w-[440px] grid-cols-8 gap-1">
          {board.flatMap((row, r) =>
            row.map((v: number, c: number) => {
              const isAttempt = attemptedSet.has(key(r, c));
              const isConflict = conflictSet.has(key(r, c));
              const isCurrent = state.r === r && state.c === c;
              return (
                <div
                  key={key(r, c)}
                  className={cn(
                    'relative flex aspect-square items-center justify-center rounded-[6px] border font-mono text-[9px] transition-all duration-200',
                    v === 0 ? 'border-white/[0.06] bg-white/[0.02] text-transparent' : VIZ_COLORS[(v - 1) % VIZ_COLORS.length],
                    isAttempt && !isConflict && 'ring-2 ring-sky-300 ring-offset-1 ring-offset-ink-950',
                    isConflict && '!border-amber-300 !bg-amber-300/80 !text-ink-950 ring-2 ring-amber-300/60',
                    isCurrent && v === 0 && 'border-acid-300/60 bg-acid-300/10',
                  )}
                >
                  {v > 0 ? v : ''}
                  {isCurrent && v === 0 && <span className="absolute h-1.5 w-1.5 rounded-full bg-acid-300" />}
                </div>
              );
            }),
          )}
        </div>
        <div className="mt-3 flex flex-wrap justify-center gap-3 font-mono text-[10px] text-mist-500">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px] bg-acid-300" /> placed domino</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px] border border-sky-300" /> attempted cells</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px] bg-amber-300" /> completes a 2 × 2 block</span>
        </div>
      </VizShell>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Metric label="Recursive calls" value={state.calls} tone="acid" />
        <Metric label="Domino id" value={state.id} />
        <Metric label="Event" value={state.event} />
        <Metric label="Board" value="8 × 8" />
      </div>
    </div>
  );
}

function P13Viz({ state }: VizProps) {
  const rows: number = state.rows;
  const cols: number = state.cols;
  const blocked: boolean[][] = state.blocked;
  const dp: number[][] = state.dp;
  const active = state.phase === 'cell' || state.phase === 'blocked';
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
      <VizShell className="!p-3.5">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <VizLabel>{rows} × {cols} grid · dp[r][c] = up + left</VizLabel>
          <Pill tone={state.phase === 'done' ? 'acid' : 'muted'}>{state.phase}</Pill>
        </div>
        <div className="overflow-auto">
          <div className="mx-auto grid gap-1.5" style={{ gridTemplateColumns: `repeat(${cols}, minmax(46px, 1fr))`, maxWidth: cols > 6 ? 560 : 460 }}>
            {Array.from({ length: rows * cols }, (_, k) => {
              const r = Math.floor(k / cols);
              const c = k % cols;
              const isBlocked = blocked[r]?.[c];
              const isActive = active && state.i === r && state.j === c;
              const isUp = active && state.i - 1 === r && state.j === c;
              const isLeft = active && state.i === r && state.j - 1 === c;
              return (
                <div
                  key={k}
                  className={cn(
                    'relative flex aspect-[1.25] flex-col items-center justify-center rounded-lg border font-mono transition-all',
                    isBlocked
                      ? 'border-rose-300/25 bg-rose-300/[0.08] text-rose-200/80'
                      : isActive
                        ? 'border-acid-300 bg-acid-300/20 text-acid-50 shadow-[0_0_24px_-8px_rgba(200,245,96,0.6)]'
                        : isUp || isLeft
                          ? 'border-sky-300/40 bg-sky-300/10 text-sky-100'
                          : 'border-white/[0.07] bg-white/[0.025] text-mist-200',
                  )}
                >
                  <span className="text-[9px] uppercase tracking-wider text-mist-600">{isBlocked ? 'BLOCKED' : `(${r},${c})`}</span>
                  {!isBlocked && <span className="text-[15px] font-semibold">{state.phase === 'init' ? '·' : dp[r][c]}</span>}
                  {isBlocked && <span className="text-lg leading-none">✕</span>}
                </div>
              );
            })}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-3 font-mono text-[10px] text-mist-500">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px] border border-sky-300/60 bg-sky-300/20" /> up / left parents</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px] border border-rose-300/40 bg-rose-300/15" /> blocked</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px] bg-acid-300" /> current cell</span>
        </div>
      </VizShell>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2.5">
          <Metric label="Cell (row, col)" value={active ? `${state.i + 1}, ${state.j + 1}` : '—'} />
          <Metric label="dp[i][j]" value={state.phase === 'init' ? '—' : state.value ?? (blocked[state.i]?.[state.j] ? 'blocked' : state.dp[state.i]?.[state.j])} tone={state.phase === 'done' ? 'acid' : 'default'} />
          <Metric label="From above" value={state.up ?? '—'} />
          <Metric label="From left" value={state.left ?? '—'} />
        </div>
        <div className="card-soft p-3.5 font-mono text-[11px] leading-relaxed text-mist-400">
          <VizLabel className="mb-2">Recurrence</VizLabel>
          {state.phase === 'init' && <div>dp[0][0] = 1 (empty path). Cells fill row by row.</div>}
          {state.phase === 'start' && <div>Base case dp[0][0] = 1 — one empty route.</div>}
          {state.phase === 'blocked' && <div>Cell ({state.i + 1}, {state.j + 1}) is blocked → dp stays <span className="text-rose-200">0</span>; no path may pass through it.</div>}
          {state.phase === 'cell' && (
            <>
              <div>up = {state.up ?? 0}, left = {state.left ?? 0}</div>
              <div>dp[{state.i + 1}][{state.j + 1}] = {state.up ?? 0} + {state.left ?? 0} = <span className="text-acid-200">{state.value}</span></div>
            </>
          )}
          {state.phase === 'done' && (
            <>
              <div>Destination (rows, cols) holds <span className="text-acid-200">{dp[rows - 1]?.[cols - 1]}</span>.</div>
              <div>Cells computed: {state.computedCells ?? rows * cols - blocked.flat().filter(Boolean).length}</div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function P14Viz({ state }: VizProps) {
  const source: number[][] = state.source;
  const assembled: number[][] = state.assembled;
  const color = (v: number) => (v === 0 ? 'bg-[#1b211d] text-mist-500' : v === 1 ? 'bg-acid-300 text-ink-950' : 'bg-white/[0.05] text-mist-600');
  const showPiece = state.phase === 'piece';
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <VizShell className="!p-3.5">
          <div className="mb-2.5 flex items-center justify-between gap-2"><VizLabel>Source · ((r/2)+(c/2)) mod 2</VizLabel><Pill tone="muted">25 rectangles</Pill></div>
          <div className="mx-auto grid max-w-[300px] grid-cols-8 gap-[3px]">
            {source.flatMap((row, r) =>
              row.map((v, c) => (
                <div key={`${r}-${c}`} className={cn('flex aspect-square items-center justify-center rounded-[4px] font-mono text-[9px]', color(v), showPiece && r >= state.r0 && r < state.r1 && c >= state.c0 && c < state.c1 && 'ring-2 ring-sky-300')}>
                  {v}
                </div>
              )),
            )}
          </div>
        </VizShell>
        <VizShell className="!p-3.5">
          <div className="mb-2.5 flex items-center justify-between gap-2"><VizLabel>Assembled · target (r+c) mod 2</VizLabel><Pill tone={state.valid === false ? 'warn' : state.valid ? 'acid' : 'muted'}>{state.valid === undefined ? 'building' : state.valid ? 'valid chessboard' : 'invalid'}</Pill></div>
          <div className="mx-auto grid max-w-[300px] grid-cols-8 gap-[3px]">
            {assembled.flatMap((row, r) =>
              row.map((v, c) => (
                <div key={`${r}-${c}`} className={cn('flex aspect-square items-center justify-center rounded-[4px] font-mono text-[9px] transition-all', v < 0 ? 'border border-dashed border-white/[0.07] bg-transparent text-transparent' : color(v), showPiece && r >= state.r0 && r < state.r1 && c >= state.c0 && c < state.c1 && 'ring-2 ring-sky-300')}>
                  {v < 0 ? '' : v}
                </div>
              )),
            )}
          </div>
        </VizShell>
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        <Metric label="Piece" value={state.phase === 'init' ? '—' : `${state.pieceIndex} / 25`} />
        <Metric label="Block (br, bc)" value={state.br >= 0 ? `${state.br}, ${state.bc}` : '—'} />
        <Metric label="Size" value={state.w ? `${state.h} × ${state.w}` : '—'} />
        <Metric label="Rotation" value={state.phase === 'init' ? '—' : state.degree === 0 ? 'none' : `${state.degree}°`} tone={state.rotate ? 'acid' : 'default'} />
        <Metric label="90° / 180° pieces" value={`${state.rot90} / ${state.rot180}`} />
      </div>
    </div>
  );
}

function P15Viz({ state }: VizProps) {
  const phase: string = state.phase;
  const board: number[][] = phase === 'c' || phase === 'done' ? state.board6 : state.board3;
  const size = board.length;
  const highlight = new Set<string>();
  (state.shapeCells ?? []).forEach(([r, c]: number[]) => highlight.add(`${r},${c}`));
  const showPart = phase === 'b' ? 'b' : phase === 'c' || phase === 'done' ? 'c' : 'a';
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        <Pill tone={showPart === 'a' ? 'acid' : 'muted'}>(a) 3n × 3n</Pill>
        <Pill tone={showPart === 'b' ? 'acid' : 'muted'}>(b) 5n × 5n</Pill>
        <Pill tone={showPart === 'c' ? 'acid' : 'muted'}>(c) 6n × 6n</Pill>
      </div>
      {showPart === 'b' ? (
        <VizShell>
          <VizLabel className="mb-3">Area invariant · 5n × 5n</VizLabel>
          <div className="grid gap-4 sm:grid-cols-[auto_1fr] sm:items-center">
            <div className="mx-auto grid w-fit grid-cols-5 gap-1">
              {Array.from({ length: 25 }, (_, i) => (
                <div key={i} className={cn('flex h-8 w-8 items-center justify-center rounded-md border text-[10px]', i < 24 ? 'border-rose-300/25 bg-rose-300/[0.08] text-rose-200/70' : 'border-amber-300/50 bg-amber-300/20 text-amber-100')}>·</div>
              ))}
            </div>
            <div className="space-y-2 font-mono text-[12px] leading-relaxed text-mist-300">
              <div>Every right tromino covers <span className="text-acid-200">3</span> cells.</div>
              <div>5n × 5n = 25n² cells.</div>
              <div>25 ≡ 1 (mod 3) → when 3 ∤ n, 25n² ≡ 1 (mod 3) ≠ 0.</div>
              <div className="rounded-lg border border-amber-300/25 bg-amber-300/[0.06] px-3 py-2 text-amber-100">One cell left over → no tiling for n not divisible by 3. (When 3 | n the area argument alone does not decide it.)</div>
            </div>
          </div>
        </VizShell>
      ) : (
        <VizShell>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <VizLabel>{size} × {size} board · right trominoes (L-shapes)</VizLabel>
            <div className="flex gap-1.5">
              {state.event && <Pill tone={state.event === 'reject' || state.event === 'fail' || state.event === 'backtrack' ? 'warn' : state.event === 'complete' ? 'acid' : 'muted'}>{state.event}</Pill>}
              <Pill tone="muted">DFS calls {state.calls}</Pill>
            </div>
          </div>
          <div className={cn('mx-auto grid gap-1.5', size === 3 ? 'max-w-[210px] grid-cols-3' : 'max-w-[396px] grid-cols-6')}>
            {board.flatMap((row, r) =>
              row.map((v: number, c: number) => {
                const hl = highlight.has(`${r},${c}`);
                const phaseHL = (phase === 'a' || phase === 'b') && state.r === r && state.c === c;
                return (
                  <div
                    key={`${r}-${c}`}
                    className={cn(
                      'flex aspect-square items-center justify-center rounded-lg border font-mono text-[11px] transition-all duration-200',
                      v > 0 ? VIZ_COLORS[(v - 1) % VIZ_COLORS.length] : 'border-dashed border-white/10 bg-white/[0.015] text-mist-700',
                      hl && 'ring-2 ring-sky-300 ring-offset-2 ring-offset-ink-950',
                      phaseHL && 'ring-2 ring-acid-300 ring-offset-2 ring-offset-ink-950',
                    )}
                  >
                    {v > 0 ? v : '·'}
                  </div>
                );
              }),
            )}
          </div>
          {showPart === 'a' && (
            <div className="mt-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 font-mono text-[11px] text-mist-400">
              {state.event === 'enter' && <>first empty cell ({state.r + 1}, {state.c + 1}) → try four orientations with id {state.id}</>}
              {state.event === 'place' && <>place id {state.id} on highlighted cells, then recurse</>}
              {state.event === 'reject' && <>orientation does not fit — out of bounds or overlaps an occupied cell</>}
              {state.event === 'backtrack' && <>undo id {state.id}: no completion with this placement</>}
              {state.event === 'fail' && <>no orientation completes the board → return false</>}
              {state.event === 'complete' && <>all 9 cells covered → true</>}
              {state.event === 'init' && <>DFS covers the first empty cell with each L-orientation, backtracking on failure.</>}
            </div>
          )}
          {showPart === 'c' && <div className="mt-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 font-mono text-[11px] text-mist-400">Each 2 × 3 block holds two trominoes (ids {state.id ? `${state.id - 1} & ${state.id}` : '1 & 2'}). Six blocks tile 6 × 6 with 8 pieces — highlighted: piece {state.id ?? '—'}.</div>}
        </VizShell>
      )}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Metric label="(a) 3 × 3 DFS calls" value={state.calls} />
        <Metric label="(a) tileable?" value={String(state.can3x3)} tone={state.can3x3 ? 'warn' : 'default'} />
        <Metric label="(b) 25 mod 3" value="1" />
        <Metric label="(c) 6 × 6 pieces" value="8" tone="acid" />
      </div>
    </div>
  );
}

function P16Viz({ state }: VizProps) {
  const schedule: [string, string][] = state.schedule ?? [];
  const results: { n: number; minTime: number }[] = state.results ?? [];
  const turn = state.turn;
  return (
    <div className="space-y-4">
      <VizShell>
        <div className="mb-3 flex items-center justify-between gap-2">
          <VizLabel>3-pancake schedule · two sides per pancake, two slots</VizLabel>
          {turn ? <Pill tone="acid">minute {turn} of 3</Pill> : <Pill tone="muted">{state.phase}</Pill>}
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {schedule.map((slots, i) => (
            <div key={i} className={cn('rounded-2xl border p-3 transition-all', turn === i + 1 ? 'border-acid-300/50 bg-acid-300/[0.08]' : 'border-white/[0.06] bg-white/[0.02]')}>
              <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-mist-500"><span>Minute {i + 1}</span>{turn === i + 1 && <span className="text-acid-300">frying</span>}</div>
              <div className="flex gap-2">
                {slots.map((s) => {
                  const [p, side] = s.split('');
                  return (
                    <div key={s} className="flex flex-1 flex-col items-center rounded-xl border border-white/10 bg-ink-950/60 px-2 py-2.5">
                      <span className={cn('flex h-9 w-9 items-center justify-center rounded-full border-2 font-mono text-xs font-bold', p === 'P1' ? 'border-acid-300/60 bg-acid-300/15 text-acid-100' : p === 'P2' ? 'border-sky-300/50 bg-sky-300/10 text-sky-100' : 'border-amber-300/50 bg-amber-300/10 text-amber-100')}>{p}</span>
                      <span className="mt-1.5 font-mono text-[10px] text-mist-400">side {side}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 font-mono text-[11px] text-mist-400">
          Each side is fried once: P1A · P2A in minute 1, P1B · P3A in minute 2, P2B · P3B in minute 3. The two sides of one pancake never share the pan.
        </div>
      </VizShell>
      <div className="card-soft p-3.5">
        <VizLabel className="mb-2">Tests · minTime = (n == 1) ? 2 : n</VizLabel>
        <div className="flex flex-wrap gap-2">
          {(results.length ? results : state.tests.map((n: number) => ({ n, minTime: undefined }))).map((r: any) => (
            <div key={r.n} className={cn('rounded-xl border px-3 py-2 font-mono text-[11px]', r.minTime !== undefined ? 'border-acid-300/25 bg-acid-300/[0.06] text-acid-100' : 'border-white/[0.06] bg-white/[0.02] text-mist-500')}>
              n = {r.n} <span className="text-mist-500">→</span> {r.minTime !== undefined ? `${r.minTime} min` : '…'}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function P17Viz({ state }: VizProps) {
  const frontier = new Set<string>(state.frontier ?? []);
  const all = new Set<string>(state.allCells ?? []);
  const R = Math.max(1, Math.min(8, state.n ?? 1));
  const variant = state.variant ?? 'A';
  const rows: any[] = state.rows ?? [];
  const cells: { r: number; c: number }[] = [];
  for (let r = -R; r <= R; r++) for (let c = -R; c <= R; c++) cells.push({ r, c });
  const hasGrid = all.size > 0;
  return (
    <div className="space-y-4">
      <VizShell className="!p-3.5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <VizLabel>Exact-move BFS · n = {state.n} · {variant === 'A' ? '(a) 8 directions' : '(b) 4 orthogonal directions'}</VizLabel>
          <div className="flex gap-1.5">
            <Pill tone="muted">move {state.move} / {state.n}</Pill>
            {hasGrid && <Pill tone="acid">frontier {frontier.size}</Pill>}
          </div>
        </div>
        {hasGrid ? (
          <div className="overflow-auto">
            <div className="mx-auto grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${2 * R + 1}, minmax(0, 1fr))`, maxWidth: 430 }}>
              {cells.map(({ r, c }) => {
                const k = `${r},${c}`;
                const isFrontier = frontier.has(k);
                const isReached = all.has(k);
                const origin = r === 0 && c === 0;
                return (
                  <div
                    key={k}
                    title={`(${r}, ${c})`}
                    className={cn(
                      'flex aspect-square items-center justify-center rounded-[5px] border text-[8px] transition-all',
                      isFrontier
                        ? 'border-acid-300/70 bg-acid-300/80 text-ink-950'
                        : isReached
                          ? variant === 'A' ? 'border-sky-300/25 bg-sky-300/[0.12] text-sky-100/80' : 'border-violet-300/25 bg-violet-300/[0.12] text-violet-100/80'
                          : 'border-white/[0.035] bg-white/[0.012] text-transparent',
                      origin && !isFrontier && isReached && 'ring-1 ring-white/40',
                    )}
                  >
                    {isFrontier ? '●' : isReached ? '·' : ''}
                  </div>
                );
              })}
            </div>
            <div className="mt-2 text-center font-mono text-[10px] text-mist-500">grid spans ({-R}…{R}) × ({-R}…{R}) · bright = reachable in exactly {state.move} move{state.move === 1 ? '' : 's'}</div>
          </div>
        ) : (
          <div className="flex min-h-[180px] items-center justify-center text-center font-mono text-[11px] text-mist-500">
            {state.phase === 'done' ? 'All rows verified — formulas and BFS counts agree.' : 'Layer visual appears while a variant BFS is running.'}
          </div>
        )}
      </VizShell>
      <div className="card-soft overflow-hidden">
        <div className="grid grid-cols-5 gap-2 border-b border-white/[0.06] px-3 py-2 font-mono text-[9px] uppercase tracking-widest text-mist-500">
          <span>n</span><span className="text-right">(a) formula</span><span className="text-right">(a) BFS</span><span className="text-right">(b) formula</span><span className="text-right">(b) BFS</span>
        </div>
        {rows.length === 0 && <div className="px-3 py-3 font-mono text-[11px] text-mist-600">Rows appear as each n finishes.</div>}
        {rows.map((r) => (
          <div key={r.n} className="grid grid-cols-5 gap-2 border-b border-white/[0.04] px-3 py-2 font-mono text-[11px] text-mist-300 last:border-0">
            <span className="text-mist-100">{r.n}</span><span className="text-right">{r.fA}</span><span className="text-right text-acid-200">{r.bfsA}</span><span className="text-right">{r.fB}</span><span className="text-right text-acid-200">{r.bfsB}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const PHASE_ORDER = ['init', 'start', 'end', 'moves', 'required', 'compare', 'done'];
function P18Viz({ state }: VizProps) {
  const idx = PHASE_ORDER.indexOf(state.phase);
  const moves: number = state.movesNeeded;
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <VizShell className="!p-3.5">
        <div className="mb-2.5 flex items-center justify-between gap-2"><VizLabel>8 × 8 board · (r + c) mod 2 colouring</VizLabel><Pill tone="muted">64 squares · {moves} moves</Pill></div>
        <div className="mx-auto grid max-w-[340px] grid-cols-8 gap-[3px]">
          {Array.from({ length: 64 }, (_, k) => {
            const r = Math.floor(k / 8);
            const c = k % 8;
            const v = (r + c) % 2;
            const isStart = r === 0 && c === 0;
            const isEnd = r === 7 && c === 7;
            return (
              <div key={k} className={cn('relative flex aspect-square items-center justify-center rounded-[5px] border font-mono text-[9px] font-bold', v === 0 ? 'border-white/[0.08] bg-[#1a201d] text-mist-400' : 'border-white/10 bg-white/[0.12] text-mist-200', (isStart || isEnd) && 'ring-2 ring-acid-300 ring-offset-2 ring-offset-ink-950')}>
                {isStart ? 'S' : isEnd ? 'E' : ''}
              </div>
            );
          })}
        </div>
        <div className="mt-2 flex justify-center gap-4 font-mono text-[10px] text-mist-500">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px] bg-[#1a201d] ring-1 ring-white/15" /> colour 0</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px] bg-white/20" /> colour 1</span>
        </div>
      </VizShell>
      <div className="space-y-2.5">
        {[
          { label: 'Start (0, 0) colour', value: `${state.startColor}`, show: idx >= 1 },
          { label: 'End (7, 7) colour', value: `${state.endColor}`, show: idx >= 2 },
          { label: 'Moves needed = 64 − 1', value: `${moves} (odd)`, show: idx >= 3 },
          { label: 'Required colour after moves', value: `(${state.startColor} + ${moves}) mod 2 = ${state.requiredColor}`, show: idx >= 4 },
          { label: 'Target colour vs required', value: `${state.endColor} vs ${state.requiredColor}`, show: idx >= 5 },
        ].map((row) => (
          <div key={row.label} className={cn('flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 transition-all', row.show ? 'border-white/[0.08] bg-white/[0.035]' : 'border-white/[0.04] bg-transparent opacity-40')}>
            <span className="text-[12px] text-mist-300">{row.label}</span>
            <span className="font-mono text-[12px] text-acid-200">{row.show ? row.value : '…'}</span>
          </div>
        ))}
        <div className={cn('rounded-2xl border px-4 py-4 text-center font-display text-xl font-semibold transition-all', idx >= 5 ? 'border-acid-300/30 bg-acid-300/[0.08] text-acid-100' : 'border-white/[0.05] text-mist-600')}>
          {idx >= 5 ? 'IMPOSSIBLE' : 'Compare colours…'}
        </div>
      </div>
    </div>
  );
}

function P19Viz({ state }: VizProps) {
  const digits: number = state.digits;
  const pages: number = state.pages;
  const ranges = [
    { label: 'pages 1–9', base: 0, cap: 9, pages: 9, per: 1 },
    { label: 'pages 10–99', base: 9, cap: 180, pages: 90, per: 2 },
    { label: 'pages 100–999', base: 189, cap: 2700, pages: 900, per: 3 },
  ];
  const phase = state.phase;
  return (
    <div className="space-y-4">
      <VizShell>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <VizLabel>Digits used across page ranges · target D = {digits}</VizLabel>
          <Pill tone={state.match === false ? 'warn' : phase === 'done' ? 'acid' : 'muted'}>{phase}</Pill>
        </div>
        <div className="space-y-2.5">
          {ranges.map((rg) => {
            const used = Math.max(0, Math.min(rg.cap, digits - rg.base));
            const pct = Math.min(100, (used / rg.cap) * 100);
            const complete = used >= rg.cap;
            return (
              <div key={rg.label} className={cn('rounded-xl border px-3 py-2.5', complete ? 'border-acid-300/25 bg-acid-300/[0.04]' : used > 0 ? 'border-sky-300/25 bg-sky-300/[0.04]' : 'border-white/[0.05] bg-white/[0.015]')}>
                <div className="mb-1.5 flex items-center justify-between font-mono text-[11px]">
                  <span className="text-mist-300">{rg.label}</span>
                  <span className={complete ? 'text-acid-200' : used > 0 ? 'text-sky-200' : 'text-mist-600'}>{used} / {rg.cap} digits</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/[0.05]">
                  <div className={cn('h-full rounded-full transition-all duration-500', complete ? 'bg-acid-300' : 'bg-sky-300/80')} style={{ width: `${pct}%` }} />
                </div>
                <div className="mt-1 font-mono text-[9px] text-mist-600">{rg.per} digit{rg.per === 1 ? '' : 's'} per page · {rg.pages} pages in range</div>
              </div>
            );
          })}
        </div>
        <div className="mt-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 font-mono text-[11px] text-mist-300">
          {state.rangeLabel ? <><span className="text-mist-500">range</span> {state.rangeLabel} <span className="mx-1 text-mist-600">·</span></> : null}
          {state.formula ?? 'locating the range…'}
        </div>
      </VizShell>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Metric label="Target digits" value={digits} />
        <Metric label="pages" value={pages} tone="acid" />
        <Metric label="Verified digit total" value={state.verified ?? '…'} tone={state.match === false ? 'warn' : 'default'} />
        <Metric label="Digits match?" value={state.match === undefined ? '…' : state.match ? 'yes' : 'NO — off by ' + (digits - (state.verified ?? 0))} tone={state.match === false ? 'warn' : 'default'} />
      </div>
    </div>
  );
}

function P20Viz({ state }: VizProps) {
  const tri: number[][] = state.triangle;
  const dp: number[][] = state.dp;
  const n = tri.length;
  const phase: string = state.phase;
  const computedRow = phase === 'init' ? -1 : phase === 'cell' ? state.r : n - 1;
  const pathSet = new Set<string>((state.pathCells ?? []).map((p: any) => `${p.r},${p.c}`));
  const pathCells: any[] = state.pathCells ?? [];
  const activePath = phase === 'path' || phase === 'done';
  const isParent = (r: number, c: number) => phase === 'cell' && state.r !== undefined && r === state.r - 1 && c === state.fromCol && state.fromCol !== null && state.fromCol !== undefined;
  return (
    <div className="space-y-4">
      <VizShell>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <VizLabel>Number triangle · value / best sum to cell</VizLabel>
          <div className="flex gap-1.5">
            <Pill tone="muted">{n} rows</Pill>
            {state.bestCol !== undefined && <Pill tone="acid">best bottom col {state.bestCol + 1}</Pill>}
          </div>
        </div>
        <div className="flex flex-col items-center gap-1.5 overflow-x-auto pb-1">
          {tri.map((row, r) => (
            <div key={r} className="flex gap-1.5">
              {row.map((v, c) => {
                const onPath = activePath && pathSet.has(`${r},${c}`);
                const current = phase === 'cell' && state.r === r && state.c === c;
                const parent = isParent(r, c);
                const shown = r <= computedRow;
                return (
                  <div
                    key={c}
                    className={cn(
                      'flex h-[52px] w-[58px] flex-col items-center justify-center rounded-xl border font-mono transition-all duration-200',
                      onPath
                        ? 'border-acid-300 bg-acid-300/20 text-acid-50'
                        : current
                          ? 'border-sky-300 bg-sky-300/15 text-sky-50'
                          : parent
                            ? 'border-sky-300/50 bg-sky-300/[0.08] text-sky-100'
                            : 'border-white/[0.07] bg-white/[0.025] text-mist-300',
                    )}
                  >
                    <span className="text-[12px] leading-none">{v}</span>
                    <span className={cn('mt-1.5 rounded px-1.5 py-0.5 text-[10px] leading-none', shown ? onPath ? 'bg-acid-300 text-ink-950' : 'bg-white/[0.07] text-acid-200' : 'text-mist-700')}>
                      {shown ? dp[r][c] : '·'}
                    </span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <div className="mt-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-center font-mono text-[11px] text-mist-400">
          {phase === 'init' && 'dp[0][0] = triangle[0][0]; then fill row by row.'}
          {phase === 'cell' && state.candidates && <>{state.candidates} → pick <span className="text-acid-200">{state.value}</span></>}
          {phase === 'best' && <>Bottom row maximum <span className="text-acid-200">{dp[n - 1][state.bestCol ?? 0]}</span> at column {(state.bestCol ?? 0) + 1}</>}
          {phase === 'path' && <>Reconstructing upward from the best bottom cell: step {((state.pathIndex ?? 0) + 1)} / {pathCells.length}</>}
          {phase === 'done' && <>Path <span className="text-acid-200">{pathCells.map((p: any) => tri[p.r][p.c]).join(' → ')}</span> sums to <span className="text-acid-200">{dp[n - 1][state.bestCol]}</span></>}
        </div>
      </VizShell>
      {activePath && state.pathValues && (
        <div className="flex flex-wrap gap-1.5">
          {pathCells.map((p: any, i: number) => (
            <span key={i} className={cn('flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 font-mono text-[11px]', i <= (state.pathIndex ?? 0) ? 'border-acid-300/35 bg-acid-300/[0.08] text-acid-100' : 'border-white/[0.05] text-mist-600')}>
              <span className="text-mist-500">({p.r + 1},{p.c + 1})</span> {tri[p.r][p.c]}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export const SET2: Record<number, ComponentType<VizProps>> = {
  11: P11Viz,
  12: P12Viz,
  13: P13Viz,
  14: P14Viz,
  15: P15Viz,
  16: P16Viz,
  17: P17Viz,
  18: P18Viz,
  19: P19Viz,
  20: P20Viz,
};
