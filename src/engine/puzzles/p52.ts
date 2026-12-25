// Book puzzle 52 — Counting Triangles
// A large triangle is subdivided iteratively; iteration k (k > 1) adds 3(k-1)
// new small triangles, so T(n) = 1 + 3(1 + 2 + ... + (n-1)) = 3n(n-1)/2 + 1.
// The trace adds the new triangles iteration by iteration and checks the closed form.
import type { PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P52Draft = { n: number };
export type P52Input = { n: number };

function parse(draft: P52Draft): P52Input {
  return { n: reqInt(draft.n, 'iterations', 1, 40) };
}

function table(history: number[][], n: number, total: number): ViewSpec {
  return {
    kind: 'table',
    label: 'Triangles added on each iteration',
    colHeaders: ['iteration k', 'new: 3(k − 1)', 'total T(k)'],
    rowHeaders: history.map((r) => `k=${r[0]}`),
    rows: history.map((r) => [r[1], r[2]]),
    highlight: history.length ? [[history.length - 1, 1]] : [],
    stats: [
      { label: 'Iteration', value: `${history.length} / ${n}` },
      { label: 'Total triangles', value: total },
      { label: 'Closed form', value: (3 * n * (n - 1)) / 2 + 1 },
    ],
    note: 'Each new iteration adds triangles along the three sides: 3 on iteration 2, 6 on iteration 3, 9 on iteration 4, and in general 3(k − 1).',
  };
}

function solve(input: P52Input) {
  const n = input.n;
  const tr = new BookTrace();
  const history: number[][] = [];
  let total = 1;
  tr.push(
    'Iteration 1',
    table([[1, 0, 1]], n, 1),
    'The first iteration is a single small triangle: T(1) = 1. Each later iteration adds 3(k − 1) new small triangles around the boundary.',
    n === 1,
  );
  for (let k = 2; k <= n; k++) {
    const added = 3 * (k - 1);
    total += added;
    history.push([k, added, total]);
    const rows = [[1, 0, 1], ...history];
    tr.push(
      `Iteration ${k}: +${added} new triangles → ${total}`,
      table(rows, n, total),
      `Iteration ${k} adds 3·(${k} − 1) = ${added} triangles: one new triangle at each of the ${k} subdivision points along each of the three sides. T(${k}) = ${total - added} + ${added} = ${total}.`,
      k === n,
    );
  }
  const rows = [[1, 0, 1], ...history];
  const closed = (3 * n * (n - 1)) / 2 + 1;
  tr.push(
    `After ${n} iteration${n === 1 ? '' : 's'}: T(${n}) = ${total}`,
    {
      kind: 'numbers',
      label: 'Closed form',
      items: [
        { value: `1 + 3·(1 + 2 + … + ${n - 1})`, label: 'sum of additions' },
        { value: `3·${n}·${n - 1}/2 + 1`, label: 'closed form' },
        { value: total, label: `T(${n})`, tone: 'acid' },
      ],
      stats: [
        { label: 'n', value: n },
        { label: 'Added on iteration n', value: 3 * (n - 1) },
        { label: 'Total T(n)', value: total },
        { label: 'Formula agrees', value: total === closed ? 'yes' : 'no' },
      ],
      note: `The table method gives ${total}; the closed form 3n(n−1)/2 + 1 gives ${closed}.`,
    },
    `T(${n}) = 1 + 3·(1 + 2 + … + ${n - 1}) = 1 + 3·${n}(${n} − 1)/2 = ${closed}.`,
    true,
  );

  const addedTotal = rows.reduce((a, r) => a + r[1], 0);
  return bookResult(tr, {
    answer: `T(${n}) = ${total} triangles`,
    answerLabel: 'Small triangles after n iterations',
    summary: `Iteration k adds 3(k − 1) new small triangles, so T(n) = 1 + 3(1 + 2 + … + (n − 1)) = 3n(n − 1)/2 + 1. For n = ${n} that is ${total}.`,
    checks: [
      check('Sum of additions equals 3n(n−1)/2', `${addedTotal} = ${(3 * n * (n - 1)) / 2}`, addedTotal === (3 * n * (n - 1)) / 2),
      check('Table total equals closed form', `${total} = ${closed}`, total === closed),
      check('T(1) = 1 (base case)', '1', rows[0][2] === 1),
      check('Each iteration adds 3(k − 1)', rows.map((r) => r[1]).join(', '), rows.every((r) => r[1] === 3 * (r[0] - 1))),
    ],
    metrics: [
      { label: 'Iterations n', value: n },
      { label: 'New triangles on iteration n', value: 3 * (n - 1) },
      { label: 'Total T(n)', value: total },
      { label: '3n(n−1)/2 + 1', value: closed },
    ],
    explanation: [
      'On iteration k − 1 the big triangle is divided into k − 1 strips; iteration k adds one small triangle at each of the k − 1 new points on each of the three sides (the corners count once), for 3(k − 1) new triangles in total.',
      'Adding these up: T(n) = 1 + 3·1 + 3·2 + … + 3(n − 1) = 1 + 3·(1 + 2 + … + (n − 1)).',
      'The sum of the first n − 1 integers is (n − 1)n/2, so T(n) = 3(n − 1)n/2 + 1.',
      'Equivalently, T(n) = 3·C(n, 2) + 1: every pair of division points contributes one triangle, plus the original one. This is the standard handshake/pair-counting formula.',
      `For n = ${n}: T = 3·${n}·${n - 1}/2 + 1 = ${total}. The simulation adds the new triangles one iteration at a time and gets the same number.`,
      'Complexity: O(n) arithmetic operations (or O(1) with the closed form); O(n) space only because the table history is kept for the trace.',
    ],
    javaOutput: [
      ...rows.map((r) => `  After iteration ${r[0]}: new = ${r[1]}, total = ${r[2]}`),
      `  T(${n}) = 3*${n}*(${n}-1)/2 + 1 = ${closed}`,
    ].join('\n'),
  });
}

export const p52: PuzzleLogic<P52Draft, P52Input> = {
  defaultDraft: { n: 5 },
  presets: [
    { label: 'Book table (n = 4 → 19)', draft: { n: 4 } },
    { label: 'Default (n = 5 → 31)', draft: { n: 5 } },
    { label: 'Base case (n = 1 → 1)', draft: { n: 1 } },
    { label: 'Larger figure (n = 10 → 136)', draft: { n: 10 } },
  ],
  parse,
  solve,
};
