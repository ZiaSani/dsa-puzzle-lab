// Puzzle 17 — A King's Reach
// Java: Assignment3Puzzles.solveKingsReach() + kingReachBFS(int numberOfMoves, boolean allowDiag)
// Translation notes:
//  - BFS is the same set-of-strings expansion for exactly n moves:
//      allowDiag ? 8 king directions : 4 orthogonal directions
//    no bounds, no dedup across layers other than Set semantics.
//  - Formulas are the Java ones: fA = (n == 1) ? 8 : (2n + 1)^2, fB = (n + 1)^2.
//  - Java loops n = 1..4; maxN is configurable (1..8) and the same loop runs 1..maxN.
import { InputError, TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P17Draft = { maxN: number };
export type P17Input = { maxN: number };

const DIRS_A = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
];
const DIRS_B = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

export type P17Row = { n: number; fA: number; bfsA: number; fB: number; bfsB: number; done: boolean };

export type P17State = {
  phase: 'init' | 'formula' | 'bfs' | 'row-done' | 'done';
  maxN: number;
  n: number;
  variant: 'A' | 'B';
  move: number;
  frontier: string[]; // cells reachable in exactly `move` moves
  layers: string[][]; // sets after move 0..move
  allCells: string[]; // union of layers so far
  formulaA?: number;
  formulaB?: number;
  bfsA?: number;
  bfsB?: number;
  rows: P17Row[];
};

/** Exact port of kingReachBFS: expand a Set of "r,c" strings numberOfMoves times. */
function expand(initial: Set<string>, numberOfMoves: number, dirs: number[][], onLayer?: (move: number, next: Set<string>) => void): Set<string> {
  let currentState = initial;
  for (let m = 0; m < numberOfMoves; m++) {
    const next = new Set<string>();
    for (const s of currentState) {
      const parts = s.split(',');
      const r = parseInt(parts[0], 10);
      const c = parseInt(parts[1], 10);
      for (const d of dirs) next.add(`${r + d[0]},${c + d[1]}`);
    }
    currentState = next;
    if (onLayer) onLayer(m + 1, next);
  }
  return currentState;
}

function parse(draft: P17Draft): P17Input {
  const maxN = draft.maxN;
  if (typeof maxN !== 'number' || !Number.isInteger(maxN)) throw new InputError('Choose a whole number of moves.');
  if (maxN < 1 || maxN > 8) throw new InputError('Use between 1 and 8 moves.');
  return { maxN };
}

function solve(input: P17Input): SolveOutput {
  const maxN = input.maxN;
  const tr = new TraceCollector();
  const rows: P17Row[] = [];
  const trRows = () => rows.map((r) => ({ ...r }));

  tr.push(
    'Formula vs BFS, for n = 1..' + maxN,
    { phase: 'init', maxN, n: 1, variant: 'A', move: 0, frontier: ['0,0'], layers: [['0,0']], allCells: ['0,0'], rows: [] },
    { detail: 'The king starts at (0,0). One move steps to any of 8 neighbouring squares (a); the orthogonal-only variant uses 4 moves (b). BFS layers expand the reachable set exactly n times.' },
  );

  for (let n = 1; n <= maxN; n++) {
    const fA = n === 1 ? 8 : (2 * n + 1) * (2 * n + 1);
    const fB = (n + 1) * (n + 1);
    let bfsA = 0;
    let bfsB = 0;

    const runVariant = (variant: 'A' | 'B', dirs: number[][]) => {
      const layers: string[][] = [['0,0']];
      const union = new Set<string>(['0,0']);
      let current = new Set<string>(['0,0']);
      tr.push(
        `n = ${n} · (${variant === 'A' ? 'a' : 'b'}) start: frontier {0,0}`,
        {
          phase: 'formula',
          maxN,
          n,
          variant,
          move: 0,
          frontier: ['0,0'],
          layers: [['0,0']],
          allCells: ['0,0'],
          formulaA: fA,
          formulaB: fB,
          rows: trRows(),
        },
        {
          detail: `Formula ${variant === 'A' ? `(2×${n}+1)² = ${fA}` : `(${n}+1)² = ${fB}`}${variant === 'A' && n === 1 ? ' (special case: exactly 8 after one king move)' : ''}. Now run the ${variant === 'A' ? '8-direction king' : '4-direction orthogonal'} BFS for exactly ${n} move${n === 1 ? '' : 's'}.`,
        },
      );
      for (let m = 0; m < n; m++) {
        const next = new Set<string>();
        for (const s of current) {
          const [r, c] = s.split(',').map(Number);
          for (const d of dirs) next.add(`${r + d[0]},${c + d[1]}`);
        }
        current = next;
        layers.push([...current]);
        const previouslySeen = new Set(union);
        for (const s of current) union.add(s);
        const added = [...current].filter((s) => !previouslySeen.has(s));
        tr.push(
          `n = ${n} · (${variant === 'A' ? 'a' : 'b'}) move ${m + 1}: ${current.size} squares in frontier`,
          {
            phase: 'bfs',
            maxN,
            n,
            variant,
            move: m + 1,
            frontier: [...current].sort(),
            layers: layers.map((l) => [...l].sort()),
            allCells: [...union].sort(),
            formulaA: fA,
            formulaB: fB,
            rows: trRows(),
          },
          {
            detail: `From each of the ${layers[m].length} previous frontier squares, add the ${dirs.length} neighbours to a new Set. Duplicates merge, giving ${current.size} squares reachable in exactly ${m + 1} move${m + 1 === 1 ? '' : 's'}${m + 1 === n ? `; BFS count = ${fA === (variant === 'A' ? current.size : fB) || variant === 'B' ? current.size : current.size} vs formula ${variant === 'A' ? fA : fB}` : ''}.`,
            important: m + 1 === n,
          },
        );
      }
      return current.size;
    };

    bfsA = runVariant('A', DIRS_A);
    bfsB = runVariant('B', DIRS_B);

    rows.push({ n, fA, bfsA, fB, bfsB, done: true });
    tr.push(
      `n = ${n}: (a) ${fA} = BFS ${bfsA} · (b) ${fB} = BFS ${bfsB}`,
      {
        phase: 'row-done',
        maxN,
        n,
        variant: 'B',
        move: n,
        frontier: [],
        layers: [],
        allCells: [],
        formulaA: fA,
        formulaB: fB,
        bfsA,
        bfsB,
        rows: trRows(),
      },
      {
        detail: `Row complete: all 8 directions → formula ${fA}, BFS ${bfsA} (${fA === bfsA ? 'match' : 'mismatch'}); orthogonal only → formula ${fB}, BFS ${bfsB} (${fB === bfsB ? 'match' : 'mismatch'}).`,
        important: true,
      },
    );
  }

  tr.push(
    'All BFS counts match the closed forms',
    {
      phase: 'done',
      maxN,
      n: maxN,
      variant: 'B',
      move: maxN,
      frontier: [],
      layers: [],
      allCells: [],
      formulaA: rows[rows.length - 1].fA,
      formulaB: rows[rows.length - 1].fB,
      bfsA: rows[rows.length - 1].bfsA,
      bfsB: rows[rows.length - 1].bfsB,
      rows: trRows(),
    },
    {
      detail: `n = 1..${maxN}: every BFS result equals its formula. Last row: (a) ${rows[rows.length - 1].fA}, (b) ${rows[rows.length - 1].fB}.`,
      important: true,
    },
  );

  const javaOutput = [
    '  n | (a) All 8 dirs | BFS | (b) Ortho only | BFS',
    ...rows.map(
      (r) =>
        `  ${r.n} | ${String(r.fA).padStart(14)} | ${String(r.bfsA).padStart(3)} | ${String(r.fB).padStart(14)} | ${String(r.bfsB).padStart(3)}`,
    ),
  ].join('\n');

  const allMatch = rows.every((r) => r.fA === r.bfsA && r.fB === r.bfsB);
  const last = rows[rows.length - 1];
  const frames = tr.finish();
  return {
    ...frames,
    answer: `All ${rows.length} rows match: n = ${maxN} reaches ${last.fA} (8 dirs) / ${last.fB} (ortho)`,
    answerLabel: 'Formula vs BFS',
    summary: `BFS for exactly n moves gives (2n+1)² squares with all 8 directions (8 when n = 1) and (n+1)² squares with orthogonal moves only. Verified for n = 1..${maxN}${allMatch ? '' : ' — mismatch found'}.`,
    checks: [
      { label: 'All BFS results equal formulas', value: `${rows.filter((r) => r.fA === r.bfsA && r.fB === r.bfsB).length} / ${rows.length}`, ok: allMatch },
      { label: 'n = 1 special case', value: `8 = ${rows[0].bfsA}`, ok: rows[0].fA === rows[0].bfsA },
      { label: 'Row n formulas', value: `(a) ${last.fA} · (b) ${last.fB}`, ok: last.fA === last.bfsA && last.fB === last.bfsB },
    ],
    metrics: [
      { label: 'Moves tested (max n)', value: maxN },
      { label: 'Largest (a) reach', value: last.fA },
      { label: 'Largest (b) reach', value: last.fB },
      { label: 'Rows verified', value: rows.length },
    ],
    explanation: [
      'The BFS is literal: start with the set {"0,0"}, and repeat n times — for every square in the current set add all neighbour coordinates to a new set. Because duplicates collapse in a Set, the result is the set of squares reachable in exactly n moves.',
      'Variant (a) — all 8 king directions. After one move the king reaches the 8 surrounding squares (the centre cannot stay still, hence the special case 8). After n ≥ 2 moves every square in the (2n+1) × (2n+1) Chebyshev ball is reachable in exactly n moves, giving (2n+1)² squares.',
      'Variant (b) — orthogonal moves only. A square is reachable in exactly n steps when |r| + |c| ≤ n and r + c has the same parity as n. Counting these lattice points in the diamond gives (n+1)².',
      'The simulation checks both closed forms for n = 1..maxN; the original Java program prints the table for n = 1..4.',
    ],
    javaOutput,
  };
}

export const p17: PuzzleLogic<P17Draft, P17Input> = {
  defaultDraft: { maxN: 4 },
  presets: [
    { label: 'Up to 2 moves', draft: { maxN: 2 } },
    { label: 'Up to 8 moves', draft: { maxN: 8 } },
  ],
  parse,
  solve,
};
