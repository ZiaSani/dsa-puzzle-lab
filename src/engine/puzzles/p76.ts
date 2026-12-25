// Book puzzle 76 — Efficient Rook
// A rook moves any positive number of squares horizontally or vertically.
// It must pass over every square of an n x n board (start and end squares count
// as passed over). Minimum number of moves: 2n - 1 for n > 1.
// Optimal greedy tour: start in the top-left corner (1,1), sweep the whole top
// row to the right (one move), step down one square, sweep the second row to
// the left (one move), step down, and continue snaking until the last row.
// That is n horizontal sweeps + (n-1) one-square vertical steps = 2n - 1 moves.
// Lower bound (book): a tour must contain a move along every column or a move
// along every row; either way n sweeps need at least n-1 crossing moves, so
// at least n + (n-1) = 2n-1 moves.
import type { PuzzleLogic } from '../types';
import type { GridCell, ViewSpec } from '../bookView';
import { reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P76Draft = { n: number };
export type P76Input = { n: number };

function parse(draft: P76Draft): P76Input {
  return { n: reqInt(draft.n, 'board size n', 2, 12) };
}

function boardView(n: number, passed: boolean[][], rook: [number, number], moves: number, target: number, label: string, note: string, lastPath: [number, number][] = []): ViewSpec {
  const onPath = new Set(lastPath.map(([r, c]) => `${r},${c}`));
  const cells: GridCell[][] = passed.map((row, r) =>
    row.map((v, c) => {
      const isRook = rook[0] === r && rook[1] === c;
      const isPath = onPath.has(`${r},${c}`);
      if (isRook) return { text: '♜', tone: 'acid' as const, ring: true };
      if (isPath) return { text: '·', tone: 'sky' as const };
      if (v) return { text: '·', tone: 'teal' as const };
      return { text: '' };
    }),
  );
  return {
    kind: 'grid',
    label,
    cells,
    rowLabels: Array.from({ length: n }, (_, i) => String(i + 1)),
    colLabels: Array.from({ length: n }, (_, i) => String(i + 1)),
    highlight: [[rook[0], rook[1]]],
    cellSize: n > 10 ? 'xs' : n > 7 ? 'sm' : 'md',
    stats: [
      { label: 'Moves', value: `${moves} / ${target}` },
      { label: 'Squares passed over', value: `${passed.flat().filter(Boolean).length} / ${n * n}` },
      { label: 'Rook at', value: `(${rook[0] + 1}, ${rook[1] + 1})` },
      { label: 'Unpassed squares', value: n * n - passed.flat().filter(Boolean).length },
    ],
    note,
  };
}

function solve(input: P76Input) {
  const n = input.n;
  const tr = new BookTrace();
  const target = 2 * n - 1;
  const passed: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false));
  let rook: [number, number] = [0, 0];
  passed[0][0] = true;
  let moves = 0;
  let horizontalMoves = 0, verticalMoves = 0;
  let allRookMoves = true;
  const log: string[] = [];

  tr.push(
    'Rook starts in the top-left corner (1,1)',
    boardView(n, passed, rook, 0, target, 'Start: (1,1) already counts as passed over', 'The rook may move any distance along its current row or column. Every square it lands on or flies over is “passed over”; the starting square counts automatically. Greedy plan: sweep each row completely, moving down one square at the row’s end.'),
    `Board n × n = ${n} × ${n}. The greedy tour makes n horizontal sweeps (one per row) and n − 1 vertical steps, for 2n − 1 = ${target} moves.`,
    true,
  );

  for (let r = 0; r < n; r++) {
    const dir = r % 2 === 0 ? 1 : -1;
    const targetCol = r % 2 === 0 ? n - 1 : 0;
    const from: [number, number] = [rook[0], rook[1]];
    const path: [number, number][] = [];
    const step = dir;
    for (let c = from[1] + step; c !== targetCol + step; c += step) passed[r][c] = true;
    for (let c = from[1]; c !== targetCol + step; c += step) path.push([r, c]);
    rook = [r, targetCol];
    moves++;
    horizontalMoves++;
    const to = rook;
    const over = Math.abs(to[1] - from[1]);
    log.push(`H${horizontalMoves}: (${from[0] + 1},${from[1] + 1}) -> (${to[0] + 1},${to[1] + 1})`);
    tr.push(
      `Move ${moves}: rook sweeps row ${r + 1} ${dir === 1 ? 'right' : 'left'} to (${r + 1},${targetCol + 1})`,
      boardView(n, passed, rook, moves, target, `Horizontal sweep of row ${r + 1}`, `The rook moves ${over} square${over === 1 ? '' : 's'} along row ${r + 1}, from column ${from[1] + 1} to column ${targetCol + 1}, passing over every square in between. Row ${r + 1} is now fully covered.`, path),
      `Horizontal move: (${from[0] + 1},${from[1] + 1}) → (${to[0] + 1},${to[1] + 1}); ${over + 1} squares of row ${r + 1} are covered by this sweep.`,
    );
    if (r < n - 1) {
      const vFrom: [number, number] = [r, targetCol];
      passed[r + 1][targetCol] = true;
      rook = [r + 1, targetCol];
      moves++;
      verticalMoves++;
      log.push(`V${verticalMoves}: (${vFrom[0] + 1},${vFrom[1] + 1}) -> (${r + 2},${targetCol + 1})`);
      tr.push(
        `Move ${moves}: step down to (${r + 2},${targetCol + 1})`,
        boardView(n, passed, rook, moves, target, `Vertical step to row ${r + 2}`, `One square down in column ${targetCol + 1}; the rook lands on (${r + 2},${targetCol + 1}) and will now sweep row ${r + 2} in the opposite direction.`, [[rook[0], rook[1]]]),
        `Vertical move: (${vFrom[0] + 1},${vFrom[1] + 1}) → (${r + 2},${targetCol + 1}), landing on the first square of row ${r + 2}.`,
      );
    }
  }

  const covered = passed.flat().filter(Boolean).length;
  // Verify coverage and legality from the move log: recompute from scratch.
  const checkGrid: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false));
  let cr = 0, cc = 0;
  checkGrid[0][0] = true;
  let legal = true;
  for (const l of log) {
    const m = /^[HV]\d+: \((\d+),(\d+)\) -> \((\d+),(\d+)\)$/.exec(l)!;
    const [r1, c1, r2, c2] = [Number(m[1]) - 1, Number(m[2]) - 1, Number(m[3]) - 1, Number(m[4]) - 1];
    if (r1 !== cr || c1 !== cc) legal = false;
    if (r1 === r2) {
      const step = c2 >= c1 ? 1 : -1;
      for (let c = c1; ; c += step) { checkGrid[r1][c] = true; if (c === c2) break; }
    } else if (c1 === c2) {
      const step = r2 >= r1 ? 1 : -1;
      for (let r = r1; ; r += step) { checkGrid[r][c1] = true; if (r === r2) break; }
    } else legal = false;
    cr = r2; cc = c2;
  }
  const allPassed = checkGrid.flat().every(Boolean);
  tr.push(
    `Tour complete in ${moves} = 2n − 1 moves: all ${n * n} squares passed over`,
    {
      ...boardView(n, checkGrid, rook, moves, target, `All ${n * n} squares covered in ${moves} moves`, `Every cell is marked as passed over. Horizontal sweeps: ${horizontalMoves}; vertical steps: ${verticalMoves}; total ${moves} = n + (n − 1). The book lower bound says any covering tour needs at least 2n − 1 moves, so this tour is optimal.`),
      stats: [
        { label: 'Moves', value: `${moves} = 2 × ${n} − 1` },
        { label: 'Squares passed over', value: `${checkGrid.flat().filter(Boolean).length} / ${n * n}` },
        { label: 'Horizontal sweeps', value: horizontalMoves },
        { label: 'Vertical steps', value: verticalMoves },
        { label: 'Moves all share row or column', value: legal ? 'yes' : 'no' },
      ],
    },
    `The snake tour covers all ${n * n} squares in ${moves} moves = 2n − 1, meeting the lower bound.`,
    true,
  );

  return bookResult(tr, {
    answer: `${2 * n - 1} moves — snake tour across all ${n * n} squares`,
    answerLabel: 'Minimum rook moves to pass over every square',
    summary: `Sweep the top row, step down, sweep the next row back, and so on for all n rows. That is n horizontal sweeps plus n − 1 vertical steps = 2n − 1 = ${2 * n - 1} moves. Lower bound: some direction (rows or columns) must have a move along each of its n lines, and n such sweeps need at least n − 1 moves to switch between them, so at least n + (n − 1) = 2n − 1 moves are necessary.`,
    checks: [
      check('All n² squares passed over', `${checkGrid.flat().filter(Boolean).length} / ${n * n}`, allPassed),
      check('Every move is a legal rook move (same row or same column)', `${moves} moves`, legal && allRookMoves),
      check('Number of moves = 2n − 1', `${moves} = ${target}`, moves === target && moves === 2 * n - 1),
      check('Horizontal sweeps = n', `${horizontalMoves} = ${n}`, horizontalMoves === n),
      check('Vertical steps = n − 1', `${verticalMoves} = ${n - 1}`, verticalMoves === n - 1),
      check('Meets the lower bound 2n − 1', `${moves} ≥ ${2 * n - 1}`, moves >= 2 * n - 1),
    ],
    metrics: [
      { label: 'Board', value: `${n} × ${n}` },
      { label: 'Squares to cover', value: n * n },
      { label: 'Minimum moves', value: moves },
      { label: 'Horizontal sweeps', value: horizontalMoves },
      { label: 'Vertical steps', value: verticalMoves },
    ],
    explanation: [
      'Algorithm (snake / greedy “go as far as possible before turning”): start at the top-left cell (1,1). Move the rook all the way across row 1 to column n. Move down one square to (2,n). Sweep row 2 all the way left to column 1. Step down to (3,1). Continue alternating direction on every row until row n is swept. (For n = 1 the tour has 0 moves; the puzzle assumes n > 1.)',
      'Coverage: each horizontal sweep passes over every square of one row, and the n sweeps cover all n rows, so all n² squares are passed over. The vertical moves land on a square in the next row, which that row’s sweep would cover anyway.',
      'Move count: n horizontal sweeps (one per row) plus n − 1 vertical steps (between consecutive rows) = 2n − 1 moves.',
      'Lower bound: take any rook tour that passes over every square. Either it contains at least one vertical move in every column, or some column has no vertical move. In the second case every square of that column must be covered by horizontal moves, so the tour contains a move in every row. Thus either every column or every row has a move along it.',
      'If every row has a horizontal move, those n row moves cannot be consecutive: to move from one row to a different row the rook must make a vertical move, and changing rows between n different rows requires at least n − 1 vertical moves. Total ≥ n + (n − 1) = 2n − 1. The column case is symmetric (n vertical moves plus at least n − 1 horizontal moves to switch columns).',
      'Hence 2n − 1 moves are both sufficient and necessary; the snake tour is optimal. Non-uniqueness: many other tours attain the bound (the book shows a second pattern for 8 × 8), but none can beat it.',
      `For n = ${n}: ${n} horizontal sweeps + ${n - 1} vertical steps = ${moves} moves, covering all ${n * n} squares.`,
      'Complexity: the tour lists O(n) moves and marks O(n²) squares, so O(n²) time and O(n²) space if the board is explicitly stored.',
    ],
    javaOutput: [
      `  n = ${n}`,
      ...log.map((l, i) => `  move ${i + 1}: ${l}`),
      `  moves = ${moves} (horizontal ${horizontalMoves}, vertical ${verticalMoves})`,
      `  squares passed over = ${checkGrid.flat().filter(Boolean).length} / ${n * n}`,
      `  minimum = 2n - 1 = ${2 * n - 1}`,
    ].join('\n'),
  });
}

export const p76: PuzzleLogic<P76Draft, P76Input> = {
  defaultDraft: { n: 5 },
  presets: [
    { label: 'Default 5 × 5 (9 moves)', draft: { n: 5 } },
    { label: 'Book 8 × 8 board (15 moves)', draft: { n: 8 } },
    { label: 'Smallest board n = 2 (3 moves)', draft: { n: 2 } },
    { label: '3 × 3 board (5 moves)', draft: { n: 3 } },
    { label: '12 × 12 board (23 moves)', draft: { n: 12 } },
  ],
  parse,
  solve,
};
