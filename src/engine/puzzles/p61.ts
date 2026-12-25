// Book puzzle 61 — Checkers on a Diagonal
// One checker on each square of the main diagonal of an n x n board (n >= 4).
// A move picks any two checkers and moves both one square down. Goal: all
// n checkers in the lowest row. The distance-to-go is the sum of squares below
// each checker, n(n-1)/2, and every move reduces it by 2, so a solution exists
// iff n(n-1)/2 is even (n mod 4 in {0, 1}). The book's algorithm reaches the
// bottom row in exactly n(n-1)/4 moves:
//   1. ceil((n-2)/2) pairs in consecutive columns (1,2), (3,4), ... slide down
//      together as far as possible;
//   2. floor(n/4) pairs in columns (1,3), (5,7), ... move down one square.
import type { PuzzleLogic } from '../types';
import type { GridCell, ViewSpec } from '../bookView';
import { reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P61Draft = { n: number };
export type P61Input = { n: number };

function parse(draft: P61Draft): P61Input {
  return { n: reqInt(draft.n, 'board size n', 4, 14) };
}

function potential(rows: number[], n: number): number {
  return rows.reduce((a, r) => a + (n - 1 - r), 0);
}

function boardView(n: number, rows: number[], moves: number, target: number, highlight: [number, number][], note: string, label: string): ViewSpec {
  const cells: GridCell[][] = Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => {
      const checker = rows[c] === r;
      return {
        text: checker ? '●' : '',
        tone: checker ? (r === n - 1 ? ('acid' as const) : ('sky' as const)) : undefined,
        sub: checker ? `c${c + 1}` : undefined,
      };
    }),
  );
  return {
    kind: 'grid',
    label,
    cells,
    rowLabels: Array.from({ length: n }, (_, i) => String(i + 1)),
    colLabels: Array.from({ length: n }, (_, i) => String(i + 1)),
    highlight,
    cellSize: n > 10 ? 'xs' : 'sm',
    stats: [
      { label: 'Moves', value: moves === 0 ? '0' : `${moves} / ${target}` },
      { label: 'Squares still to fall', value: potential(rows, n) },
      { label: 'Initial distance', value: (n * (n - 1)) / 2 },
      { label: 'Checkers in bottom row', value: rows.filter((r) => r === n - 1).length },
    ],
    note,
  };
}

function solve(input: P61Input) {
  const n = input.n;
  const tr = new BookTrace();
  const rows = Array.from({ length: n }, (_, i) => i); // checker c sits in column c (0-based), row c
  const P0 = (n * (n - 1)) / 2;
  const target = (n * (n - 1)) / 4;
  const solvable = P0 % 2 === 0;
  const mod = n % 4;

  tr.push(
    'Checkers on the main diagonal',
    boardView(n, rows, 0, target, rows.map((r, c) => [r, c] as [number, number]), `Checker c is in column c on row c. Each move picks two checkers and moves both down one square (they must not fall off the board).`, `${n} × ${n} board, one checker at (1,1), (2,2), …, (${n},${n}). Distance to the goal = squares still to fall = (n−1) + (n−2) + … + 1 = ${P0}.`),
    n >= 4 ? `Each move pushes exactly two checkers down one square, so it decreases the distance-to-go by exactly 2. Starting distance is n(n−1)/2 = ${P0}, which is ${solvable ? 'even' : 'odd'}.` : '',
  );

  if (!solvable) {
    tr.push(
      `Impossible: distance-to-go ${P0} is odd`,
      boardView(n, rows, 0, target, [], `n = ${n} ≡ ${mod} (mod 4). The initial sum of squares below the checkers is ${P0}, an odd number. Every move changes it by −2, so it keeps its parity forever. The goal has distance 0 (even): unreachable.`, 'No solution for this n'),
      `Each move subtracts exactly 2 from the potential, so its parity is invariant. The initial potential ${P0} is odd while the goal's potential is 0, so no sequence of moves can succeed. This happens exactly when n ≡ 2 or 3 (mod 4).`,
      true,
    );
    return bookResult(tr, {
      answer: `Impossible for n = ${n} (${P0} is odd)`,
      answerLabel: 'Solvability',
      summary: `The sum of distances below the checkers starts at n(n−1)/2 = ${P0} and drops by exactly 2 per move. Its parity never changes. For n = ${n} it is odd, so the goal (distance 0) cannot be reached.`,
      checks: [
        check('Potential parity is invariant (decreases by 2 per move)', `P = ${P0} → 0 would need ${P0}/2 moves`, P0 % 2 === 1),
        check('Initial potential is odd → goal potential 0 is even', `${P0} odd`, P0 % 2 === 1),
        check('n mod 4 is 2 or 3', `${n} mod 4 = ${mod}`, mod === 2 || mod === 3),
      ],
      metrics: [
        { label: 'Board n × n', value: n },
        { label: 'Initial potential n(n−1)/2', value: P0 },
        { label: 'Moves that would be needed', value: P0 / 2 },
        { label: 'Solvable', value: 'no' },
      ],
      explanation: [
        'Measure the distance to the goal: for each checker add the number of squares it still has to fall to reach the bottom row. Initially checkers are on rows 1..n, so the total is (n−1) + (n−2) + … + 1 + 0 = n(n−1)/2.',
        'Every legal move moves two checkers down exactly one square, so it lowers this total by exactly 2 — the parity of the total never changes.',
        'At the goal all checkers are in the lowest row and the total is 0, which is even. So if n(n−1)/2 is odd the puzzle is impossible.',
        'n(n−1)/2 is odd exactly when n ≡ 2 or 3 (mod 4): for n = 4k or 4k+1 one of n, n−1 is divisible by 4 and the product n(n−1)/2 is even; for n = 4k+2 or 4k+3 it is odd.',
        `Here n = ${n} ≡ ${mod} (mod 4), so the initial total ${P0} is odd and the goal is unreachable — no matter how cleverly pairs are chosen.`,
      ],
      javaOutput: [
        `  n = ${n}`,
        `  initial distance = n(n-1)/2 = ${P0} (odd)`,
        `  each move decreases the distance by 2: parity invariant`,
        `  no solution for n = ${n}`,
      ].join('\n'),
    });
  }

  let moves = 0;
  let potentialOk = true;
  let lastPair: [number, number] | null = null;
  let prevPotential = P0;

  // Phase 1: pairs in consecutive columns (1,2), (3,4), ... down as far as possible.
  const p1 = Math.ceil((n - 2) / 2);
  for (let k = 0; k < p1; k++) {
    const a = 2 * k;
    const b = 2 * k + 1;
    while (rows[b] < n - 1) {
      rows[a]++;
      rows[b]++;
      moves++;
      lastPair = [a, b];
      const cur = potential(rows, n);
      if (cur !== prevPotential - 2) potentialOk = false;
      prevPotential = cur;
      tr.push(
        `Move ${moves}: checkers ${a + 1} & ${b + 1} move down together`,
        boardView(n, rows, moves, target, [[rows[a], a], [rows[b], b]], `Phase 1 — pair columns ${a + 1} and ${b + 1} slide down together. Checker ${b + 1} reaches the bottom row after this move${rows[b] === n - 1 ? ' (pair finished)' : ''}.`, `Phase 1: consecutive columns ${a + 1} & ${b + 1}`),
        `Both checkers drop one row: (${rows[a]}, ${a + 1}) and (${rows[b]}, ${b + 1}) now. Potential ${prevPotential + 2} → ${cur}.`,
      );
    }
  }

  // Phase 2: floor(n/4) pairs in odd columns (1,3), (5,7), ... down one square.
  const p2 = Math.floor(n / 4);
  for (let k = 0; k < p2; k++) {
    const a = 4 * k;
    const b = 4 * k + 2;
    if (rows[a] >= n - 1 || rows[b] >= n - 1) potentialOk = false;
    rows[a]++;
    rows[b]++;
    moves++;
    lastPair = [a, b];
    const cur = potential(rows, n);
    if (cur !== prevPotential - 2) potentialOk = false;
    prevPotential = cur;
    tr.push(
      `Move ${moves}: checkers ${a + 1} & ${b + 1} move down together`,
      boardView(n, rows, moves, target, [[rows[a], a], [rows[b], b]], `Phase 2 — both remaining checkers of the odd-column pair (${a + 1}, ${b + 1}) were one row above the bottom and drop together.`, `Phase 2: odd columns ${a + 1} & ${b + 1}`),
      `Checkers ${a + 1} and ${b + 1} each move down from row ${rows[a] - 1} to row ${rows[a]}. Potential ${prevPotential + 2} → ${cur}.`,
      cur === 0,
    );
  }

  const allBottom = rows.every((r) => r === n - 1);
  const finalPotential = potential(rows, n);
  tr.push(
    `All ${n} checkers in the bottom row after ${moves} moves`,
    boardView(n, rows, moves, target, rows.map((_, c) => [n - 1, c] as [number, number]), `Every checker has reached row ${n}. ${moves} moves × 2 squares per move = ${2 * moves} drops = n(n−1)/2 = ${P0}.`, 'All checkers on the lowest row'),
    `Goal reached in ${moves} moves. The number of moves is forced: each move lowers the potential by exactly 2 and the initial potential is ${P0}, so every solution (including this one) needs exactly ${P0}/2 = ${target} moves.`,
    true,
  );

  return bookResult(tr, {
    answer: `Solvable — ${moves} moves (${p1} phase-1 pairs + ${p2} phase-2 pairs)`,
    answerLabel: `Solvable for n = ${n}`,
    summary: `n = ${n} ≡ ${mod} (mod 4), so n(n−1)/2 = ${P0} is even and the puzzle is solvable. The potential (sum of squares below the checkers) drops by 2 per move, so every solution takes exactly n(n−1)/4 = ${target} moves; the book's two-phase pairing achieves it.`,
    checks: [
      check('Potential parity is even → solvable', `${P0} is even, n mod 4 = ${mod}`, P0 % 2 === 0 && (mod === 0 || mod === 1)),
      check('Every move lowered the potential by exactly 2', `${P0} → ${finalPotential} in ${moves} moves`, potentialOk && P0 - 2 * moves === finalPotential),
      check('All n checkers are in the bottom row', `${rows.filter((r) => r === n - 1).length} / ${n}`, allBottom),
      check('Move count = n(n−1)/4', `${moves} = ${target}`, moves === target),
      check('No checker left the board', 'all rows in 1..n', rows.every((r) => r >= 1 && r <= n - 1)),
    ],
    metrics: [
      { label: 'Board n × n', value: n },
      { label: 'Initial potential n(n−1)/2', value: P0 },
      { label: 'Moves (unique count)', value: target },
      { label: 'Phase-1 pairs', value: p1 },
      { label: 'Phase-2 pairs', value: p2 },
      { label: 'Solvable', value: 'yes' },
    ],
    explanation: [
      'Potential: sum over all checkers of the number of squares still below them. Initially it is (n−1) + (n−2) + … + 1 = n(n−1)/2; at the goal it is 0.',
      'Every move sends two checkers one square down, so the potential decreases by exactly 2. Therefore the parity of the potential is invariant: a solution requires n(n−1)/2 even, i.e. n ≡ 0 or 1 (mod 4).',
      'The move count is forced as well: each move reduces the potential by 2, so every successful play makes exactly n(n−1)/4 moves.',
      'Sufficiency — phase 1: pair checkers in consecutive columns (1,2), (3,4), … and move each pair down together until the lower checker reaches the bottom row. Checker pairs slide from rows (2k+1, 2k+2) down to (n−1, n). Checker n is untouched and already at the bottom; after this phase each pair (2k+1, 2k+2) sits one row above the bottom in columns (2k+1, 2k+2).',
      'Phase 2: pairing odd columns (1,3), (5,7), … takes the checker left behind in column 2k+1 of pair (2k+1, 2k+2) together with the checker of pair (2k+3, 2k+4) that sits in column 2k+3 — both are one row above the bottom. Their simultaneous move down finishes the board. When n ≡ 0 (mod 4) column n−1 (checker n) is excluded; when n ≡ 1 (mod 4) checker n is already at the bottom, so there are always an even number of leftover odd columns, ⌊n/4⌋ pairs.',
      `For n = ${n}: initial potential ${P0}, so exactly ${target} moves; phase 1 used ${p1} pairs and phase 2 used ${p2} pairs, total ${moves} moves, and all ${n} checkers are on the bottom row.`,
      'Complexity: O(n²) moves (exactly n(n−1)/4), O(n) space to record checker rows.',
    ],
    javaOutput: [
      `  n = ${n}, initial distance = ${P0}`,
      ...Array.from({ length: 0 }, () => ''),
      `  algorithm: ${p1} consecutive-column pairs in phase 1, ${p2} odd-column pairs in phase 2`,
      `  moves made = ${moves} (= n(n-1)/4 = ${target})`,
      `  checkers in bottom row = ${rows.filter((r) => r === n - 1).length} / ${n}`,
      `  last pair moved: columns ${lastPair ? lastPair[0] + 1 : '-'} & ${lastPair ? lastPair[1] + 1 : '-'}`,
    ].join('\n'),
  });
}

export const p61: PuzzleLogic<P61Draft, P61Input> = {
  defaultDraft: { n: 8 },
  presets: [
    { label: 'Book Figure 4.39 (n = 8 → 14 moves)', draft: { n: 8 } },
    { label: 'Book Figure 4.40 (n = 9 → 18 moves)', draft: { n: 9 } },
    { label: 'Smallest solvable n = 4 (3 moves)', draft: { n: 4 } },
    { label: 'Solvable n = 5 (5 moves)', draft: { n: 5 } },
    { label: 'Impossible n = 6 (odd potential)', draft: { n: 6 } },
    { label: 'Impossible n = 7', draft: { n: 7 } },
  ],
  parse,
  solve,
};
