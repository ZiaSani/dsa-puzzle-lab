// Book puzzle 80 — The Prince's Tour
// A prince moves one square right, one square down, or one square diagonally
// up-left. The book shows a tour of the n×n board exists for every n ≥ 1.
//   n = 8: the book's Figure 4.52 tour (embedded below), starting bottom-left
//          and ending top-right.
//   Other n ≤ 8: a deterministic Warnsdorff-ordered depth-first search
//          (prefer the successor with fewest onward moves, tie by row then
//          column) starting from the bottom-left cell. For n ≤ 7 this finds a
//          Hamiltonian path immediately without backtracking blow-up.
// Every tour is validated afterwards: n² cells, consecutive difference in
// {(0,1), (1,0), (-1,-1)}, every cell visited once.
import type { PuzzleLogic } from '../types';
import type { GridCell, ViewSpec } from '../bookView';
import { reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P80Draft = { n: number };
export type P80Input = { n: number };

const MOVES: [number, number][] = [[0, 1], [1, 0], [-1, -1]];

function parse(draft: P80Draft): P80Input {
  return { n: reqInt(draft.n, 'board size n', 1, 8) };
}

const TOUR_8: number[][] = [
  [15, 16, 17, 21, 22, 23, 63, 64],
  [13, 14, 18, 19, 20, 24, 61, 62],
  [11, 12, 31, 29, 27, 25, 59, 60],
  [9, 10, 32, 30, 28, 26, 57, 58],
  [7, 8, 33, 34, 35, 36, 55, 56],
  [5, 6, 43, 41, 39, 37, 53, 54],
  [3, 4, 44, 42, 40, 38, 51, 52],
  [1, 2, 45, 46, 47, 48, 49, 50],
];

function dfsTour(n: number): number[][] {
  const order: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
  let nodes = 0;
  const LIMIT = 500000;
  const degree = (r: number, c: number): number => {
    let d = 0;
    for (const [dr, dc] of MOVES) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < n && nc >= 0 && nc < n && order[nr][nc] === 0) d++;
    }
    return d;
  };
  const rec = (r: number, c: number, k: number): boolean => {
    nodes++;
    if (nodes > LIMIT) return false;
    if (k === n * n) return true;
    const opts: { d: number; r: number; c: number }[] = [];
    for (const [dr, dc] of MOVES) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < n && nc >= 0 && nc < n && order[nr][nc] === 0) {
        opts.push({ d: degree(nr, nc), r: nr, c: nc });
      }
    }
    opts.sort((a, b) => a.d - b.d || a.r - b.r || a.c - b.c);
    for (const o of opts) {
      order[o.r][o.c] = k + 1;
      if (rec(o.r, o.c, k + 1)) return true;
      order[o.r][o.c] = 0;
    }
    return false;
  };
  order[n - 1][0] = 1;
  rec(n - 1, 0, 1);
  return order;
}

function tourFor(n: number): number[][] {
  if (n === 1) return [[1]];
  if (n === 8) return TOUR_8.map((r) => r.slice());
  return dfsTour(n);
}

function boardView(n: number, order: number[][], cur: number, label: string, note: string): ViewSpec {
  const cells: GridCell[][] = [];
  for (let r = 0; r < n; r++) {
    const row: GridCell[] = [];
    for (let c = 0; c < n; c++) {
      const v = order[r][c];
      row.push(v === 0 ? '' : { text: v, sub: v === cur ? 'current' : undefined, tone: v === cur ? 'acid' : v <= cur ? 'teal' : 'muted', ring: v === cur || v === cur - 1 });
    }
    cells.push(row);
  }
  const visited = order.flat().filter((v) => v > 0 && v <= cur).length;
  return {
    kind: 'grid',
    label,
    cells,
    cellSize: n <= 5 ? 'md' : n <= 7 ? 'sm' : 'xs',
    stats: [
      { label: 'Visit', value: `${cur} / ${n * n}` },
      { label: 'Visited cells', value: `${visited} / ${n * n}` },
      { label: 'Board', value: `${n} × ${n}` },
      { label: 'Start / current', value: `(${n - 1}, 0) → (${curPos(order, cur)[0]}, ${curPos(order, cur)[1]})` },
    ],
    note,
  };
}

function curPos(order: number[][], cur: number): [number, number] {
  for (let r = 0; r < order.length; r++) for (let c = 0; c < order.length; c++) if (order[r][c] === cur) return [r, c];
  return [0, 0];
}

function solve(input: P80Input) {
  const n = input.n;
  const tr = new BookTrace();
  const order = tourFor(n);
  const total = n * n;
  const seq: [number, number][] = Array.from({ length: total }, () => [0, 0]);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) seq[order[r][c] - 1] = [r, c];

  // Forward validation with the empty prefix.
  const seen = new Set<string>();
  let legal = true;
  let noRepeat = true;
  for (let k = 0; k < total; k++) {
    const [r, c] = seq[k];
    if (r < 0 || r >= n || c < 0 || c >= n) legal = false;
    if (seen.has(`${r},${c}`)) noRepeat = false;
    seen.add(`${r},${c}`);
    if (k > 0) {
      const dr = r - seq[k - 1][0], dc = c - seq[k - 1][1];
      if (!MOVES.some(([a, b]) => a === dr && b === dc)) legal = false;
    }
  }
  const allCells = seen.size === total && noRepeat;

  tr.push(
    'Empty board — prince starts at the bottom-left cell',
    boardView(n, Array.from({ length: n }, () => Array(n).fill(0)), 0, 'Start', `Board ${n} × ${n}. The prince may move one square right, one square down, or one square diagonally up-left. The tour must visit every cell exactly once.${n === 8 ? ' This is the book’s explicit 8 × 8 tour (Figure 4.52).' : n === 1 ? ' A 1 × 1 board is the trivial tour.' : ' For this size the tour is found by a Warnsdorff-ordered depth-first search from the bottom-left corner.'}`),
    `We need a Hamiltonian path of the ${n} × ${n} board under moves right, down and up-left. ${
      n === 8 ? 'The embedded book tour starts at the bottom-left (1) and ends at the top-right (64).' : n === 1 ? 'The single cell is trivially a tour.' : 'The search tries moves in order of fewest onward options (Warnsdorff’s rule) so that it finds a tour quickly.'
    }`,
    true,
  );

  // Grow the tour one visit at a time; only a few milestone frames if n² > 64 (never here, but keep general).
  const frameLimit = 80;
  for (let k = 1; k <= total; k++) {
    if (k <= frameLimit || k === total) {
      const [r, c] = seq[k - 1];
      const prev = k > 1 ? seq[k - 2] : null;
      const moveName = prev === null ? 'start' : r === prev[0] ? 'right' : c === prev[1] ? 'down' : 'diagonally up-left';
      tr.push(
        `Visit ${k}: ${moveName}${prev ? ` from (${prev[0]},${prev[1]})` : ''} to (${r},${c})`,
        boardView(n, order, k, `Visit ${k} of ${total}`, `The prince is at (${r}, ${c}) on visit ${k}. Visited cells are shown in teal with their visit number; the current cell is highlighted green.${prev ? ` Move (${prev[0]},${prev[1]}) → (${r},${c}) is a legal ${moveName} move.` : ''}`),
        prev
          ? `Visit ${k} at (${r}, ${c}) via ${moveName} from (${prev[0]}, ${prev[1]}) (Δ = ${r - prev[0]}, ${c - prev[1]}).`
          : `Visit 1 at (${r}, ${c}).`,
        k === total,
      );
    }
  }

  tr.push(
    `Tour complete: all ${total} cells visited exactly once`,
    {
      kind: 'numbers',
      label: `Prince's tour of the ${n} × ${n} board`,
      items: [
        { value: total, label: 'visited cells = n²', tone: 'acid' },
        { value: seq[total - 1].map((x, i) => `${i === 0 ? 'row ' : 'col '}${x}`).join(', '), label: 'last cell' },
        { value: n === 8 ? 'Figure 4.52 (book)' : n === 1 ? 'trivial' : 'Warnsdorff DFS', label: 'construction' },
      ],
      stats: [
        { label: 'Cells visited exactly once', value: allCells ? `${total} / ${total}` : 'NO' },
        { label: 'Every consecutive pair is a legal move', value: legal ? 'yes' : 'no' },
        { label: 'Tour length (visits)', value: total },
        { label: 'Start', value: `(${seq[0][0]}, ${seq[0][1]})` },
        { label: 'End', value: `(${seq[total - 1][0]}, ${seq[total - 1][1]})` },
        { label: 'Tours exist for all n ≥ 1 (book)', value: 'yes' },
      ],
      note: n === 8
        ? 'Book Figure 4.52: main diagonal from the lower-right to upper-left, plus spiral-like paths through the cells above and below the diagonal.'
        : `The tour visits ${total} cells with ${total - 1} legal prince moves.`,
    },
    `All ${total} cells were visited exactly once; each consecutive step changes the position by (0,1) right, (1,0) down, or (−1,−1) diagonally up-left.`,
    true,
  );

  return bookResult(tr, {
    answer: `Yes — a prince tour exists for n = ${n}: ${total} cells, ${total - 1} moves`,
    answerLabel: 'For which n does a prince tour exist?',
    summary: n === 8
      ? `A tour exists for every n ≥ 1. For n = 8 the board uses the book's Figure 4.52 tour: 64 cells visited exactly once, starting bottom-left (row 7, col 0) and ending top-right (row 0, col 7), every step being right, down or diagonally up-left.`
      : n === 1
        ? 'A 1 × 1 board is the trivial tour: the single square is visited and no move is needed. Tours exist for every n ≥ 1.'
        : `A tour exists for every n ≥ 1. For n = ${n}, a Warnsdorff-ordered search from the bottom-left cell finds a path visiting all ${total} cells exactly once with ${total - 1} legal prince moves.`,
    checks: [
      check('n² cells visited', `${seen.size} = ${total}`, allCells),
      check('No cell visited twice', noRepeat ? 'all distinct' : 'repeat found', noRepeat),
      check('Every consecutive step is right, down, or diagonally up-left', `${total - 1} moves`, legal),
      check('Tour length equals n²', `${seq.length} = ${total}`, seq.length === total),
      check('Starts at the bottom-left cell (n−1, 0)', `(${seq[0][0]}, ${seq[0][1]})`, seq[0][0] === n - 1 && seq[0][1] === 0),
      check('A valid prince tour was constructed for this n (every n ≥ 1 works)', `n = ${n}`, allCells && legal),
    ],
    metrics: [
      { label: 'Board n × n', value: `${n} × ${n}` },
      { label: 'Cells in tour', value: total },
      { label: 'Moves', value: total - 1 },
      { label: 'Start', value: `(${seq[0][0]}, ${seq[0][1]})` },
      { label: 'End', value: `(${seq[total - 1][0]}, ${seq[total - 1][1]})` },
      { label: 'Construction', value: n === 8 ? 'book Figure 4.52' : n === 1 ? 'trivial' : 'Warnsdorff DFS' },
    ],
    explanation: [
      'The puzzle asks for all n for which a prince — moving one square right, one square down, or one square diagonally up-left — can visit every square of an n × n board exactly once. The answer: every n ≥ 1.',
      'n = 1 is trivial. For n = 8, the book gives the explicit tour in Figure 4.52 (reproduced in the trace). It is easiest to see as three pieces: the main diagonal of the board traversed from lower-right to upper-left, a spiral-like path through every cell above the diagonal, and a symmetric spiral-like path through every cell below the diagonal.',
      'Why the 8 × 8 tour works: the three pieces partition the 64 cells. The diagonal is a sequence of up-left moves (which are legal). Within the region above the diagonal the prince walks right and down in a snake that spirals to the next layer using an up-left diagonal step, and symmetrically below the diagonal. Reading the embedded numbering 1..64 confirms that each consecutive pair differs by (0, +1), (+1, 0) or (−1, −1).',
      'The same diagonal-plus-two-spirals construction adapts to every n > 1 (the book notes alternative tours for n = 3k, 3k+1, 3k+2 in Figure 4.53), so the answer is all positive integers n.',
      'For this interactive version with n ≤ 8: n = 8 uses the book tour; n = 1 is trivial; other sizes run a depth-first search that orders each cell’s candidate successors by their onward degree (Warnsdorff’s rule) with a deterministic tie-break. The search starts at the bottom-left cell and succeeds immediately for n ≤ 7.',
      'Verification is independent of how the tour was produced: the trace checks the number of cells, the absence of repeats, and the difference vector of every consecutive pair. It also checks the start at (n−1, 0).',
      'Note that the endpoint is not constrained by the puzzle; for n = 8 the book tour ends at the top-right cell, while the DFS tours for n = 3 and n = 4 happen to end at the bottom-right.',
      `For n = ${n}: ${total} cells, ${total - 1} moves, legal = ${legal ? 'yes' : 'no'}, start = (${seq[0][0]}, ${seq[0][1]}), end = (${seq[total - 1][0]}, ${seq[total - 1][1]}).`,
      'Complexity: the board tour is n² visits → O(n²) output and O(n²) space for the numbering; the DFS runs in O(n²) typical time (Warnsdorff ordering) on the tested sizes.',
    ],
    javaOutput: [
      `  n = ${n}`,
      ...order.map((row) => `  ${row.map((v) => String(v).padStart(2, ' ')).join(' ')}`),
      `  tour length = ${total}, all cells visited = ${allCells}, all moves legal = ${legal}`,
      `  start = (${seq[0][0]},${seq[0][1]}), end = (${seq[total - 1][0]},${seq[total - 1][1]})`,
    ].join('\n'),
  });
}

export const p80: PuzzleLogic<P80Draft, P80Input> = {
  defaultDraft: { n: 8 },
  presets: [
    { label: "Book 8 × 8 tour (Figure 4.52, 64 cells)", draft: { n: 8 } },
    { label: '6 × 6 tour (n = 3k case, 36 cells)', draft: { n: 6 } },
    { label: '7 × 7 tour (n = 3k + 1 case, 49 cells)', draft: { n: 7 } },
    { label: '5 × 5 tour (25 cells)', draft: { n: 5 } },
    { label: '3 × 3 tour (9 cells)', draft: { n: 3 } },
    { label: '2 × 2 tour (4 cells)', draft: { n: 2 } },
    { label: 'Trivial 1 × 1 tour', draft: { n: 1 } },
  ],
  parse,
  solve,
};
