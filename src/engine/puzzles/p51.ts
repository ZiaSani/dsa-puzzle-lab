// Book puzzle 51 — Missing Number
// Numbers 1..n are written down and one of them (1..n) is erased. The remaining
// n-1 numbers are recited; their running sum J is accumulated and the missing
// number is S - J where S = n(n+1)/2. For n = 100 the book's mental shortcut
// with the last two digits of J is also simulated and checked.
import { InputError, type PuzzleLogic } from '../types';
import type { GridCell, ViewSpec } from '../bookView';
import { reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P51Draft = { n: number; missing: number };
export type P51Input = { n: number; missing: number };

function parse(draft: P51Draft): P51Input {
  const n = reqInt(draft.n, 'n', 2, 120);
  const missing = reqInt(draft.missing, 'missing number', 1, n);
  return { n, missing };
}

function board(n: number, missing: number, summedUpTo: number | null, cols: number, current?: number): ViewSpec {
  const cells: GridCell[][] = [];
  for (let r = 0; r < Math.ceil(n / cols); r++) {
    const row: GridCell[] = [];
    for (let c = 0; c < cols; c++) {
      const v = r * cols + c + 1;
      if (v > n) row.push('');
      else if (v === missing) row.push({ text: '?', tone: 'amber', ring: true });
      else {
        const done = summedUpTo !== null && v <= summedUpTo;
        row.push({
          text: v,
          tone: done ? 'acid' : 'muted',
          ring: v === current,
          dim: summedUpTo !== null && !done,
        });
      }
    }
    cells.push(row);
  }
  return {
    kind: 'grid',
    label: `Numbers 1..${n}`,
    cells,
    cellSize: 'xs',
    stats: [
      { label: 'n', value: n },
      { label: 'Missing (hidden)', value: '?' },
      { label: 'Full sum S = n(n+1)/2', value: (n * (n + 1)) / 2 },
    ],
    note: 'Green numbers have been recited and added to J. The “?” cell is the unknown erased number; the reciter never says it.',
  };
}

function solve(input: P51Input) {
  const n = input.n;
  const missing = input.missing;
  const tr = new BookTrace();
  const cols = n <= 100 ? 10 : 12;
  const S = (n * (n + 1)) / 2;
  const recited: number[] = [];
  for (let v = 1; v <= n; v++) if (v !== missing) recited.push(v);

  tr.push(
    'All numbers 1..n written down',
    board(n, missing, null, cols),
    `One of 1..${n} is erased; the other ${n - 1} numbers are read out in order. The full sum is S = n(n+1)/2 = ${S}.`,
    true,
  );

  let J = 0;
  const block = Math.max(1, Math.round(recited.length / 10));
  for (let i = 0; i < recited.length; i += block) {
    const chunk = recited.slice(i, i + block);
    J += chunk.reduce((a, b) => a + b, 0);
    const last = chunk[chunk.length - 1];
    tr.push(
      `Add ${chunk.length === 1 ? chunk[0] : `${chunk[0]}…${last}`}: J = ${J}`,
      {
        ...board(n, missing, last, cols, last),
        stats: [
          { label: 'Numbers summed', value: Math.min(recited.length, i + chunk.length) },
          { label: 'Running sum J', value: J },
          { label: 'Numbers still to read', value: recited.length - Math.min(recited.length, i + chunk.length) },
          { label: 'n(n+1)/2', value: S },
        ],
      },
      `Add the next ${chunk.length} recited number${chunk.length === 1 ? '' : 's'} (${chunk.join(' + ')}). Running total J = ${J}.`,
    );
  }

  const found = S - J;
  const shortcutApplies = n === 100;
  const j = J % 100;
  const shortcut = j <= 49 ? 50 - j : 150 - j;
  tr.push(
    `Missing number = S − J = ${S} − ${J} = ${found}`,
    {
      kind: 'numbers',
      label: 'Subtract the recited sum from the full sum',
      items: [
        { value: S, label: 'S = n(n+1)/2' },
        { value: `− ${J}`, label: 'recited sum J' },
        { value: found, label: 'missing number', tone: 'acid' },
      ],
      stats: [
        { label: 'Recited numbers', value: recited.length },
        { label: 'J', value: J },
        { label: 'S − J', value: found },
        { label: 'Matches erased number', value: found === missing ? 'yes' : 'no' },
      ],
      note: shortcutApplies
        ? `Mental shortcut for 1..100: J ends in ${String(j).padStart(2, '0')}; ${j <= 49 ? `50 − ${j}` : `150 − ${j}`} = ${shortcut}.`
        : 'The two-digit shortcut in the book is specific to n = 100; for other n use S − J directly.',
    },
    `S − J = ${S} − ${J} = ${found}. The erased number is ${found}.`,
    true,
  );

  return bookResult(tr, {
    answer: `Missing number = ${found}`,
    answerLabel: 'Erased number',
    summary: `The full sum 1 + 2 + … + ${n} is ${S}. The recited numbers add up to ${J}, so the erased number is ${S} − ${J} = ${found}.${shortcutApplies ? ` Book shortcut: the last two digits ${String(j).padStart(2, '0')} give ${shortcut} as well.` : ''}`,
    checks: [
      check('Recited count is n − 1', `${recited.length} = ${n - 1}`, recited.length === n - 1),
      check('Erased number is in 1..n', `${found} ∈ [1, ${n}]`, found >= 1 && found <= n),
      check('J + missing = n(n+1)/2', `${J} + ${found} = ${S}`, J + found === S && J === recited.reduce((a, b) => a + b, 0)),
      check('Recovered number equals the erased input', `${found}`, found === missing),
      ...(shortcutApplies ? [check('Two-digit shortcut gives the same answer', `${shortcut}`, shortcut === found)] : []),
    ],
    metrics: [
      { label: 'n', value: n },
      { label: 'Recited numbers', value: recited.length },
      { label: 'Recited sum J', value: J },
      { label: 'Full sum S', value: S },
      { label: 'Missing number', value: found },
    ],
    explanation: [
      'If no number were erased, the sum would be S = 1 + 2 + … + n = n(n+1)/2.',
      'Erasing one number x removes exactly x from that sum, so the recited total is J = S − x. Rearranging gives x = S − J.',
      'The algorithm simply adds the n − 1 recited numbers once (O(n) time, O(1) extra space) and performs one subtraction.',
      `For n = 100, S = 5050. A mental shortcut: J = 4950 − x, so the last two digits of J are (50 − x) mod 100. If the last two digits are j ≤ 49 the missing number is 50 − j; if j ≥ 50 it is 150 − j. Here j = ${String(j).padStart(2, '0')}, giving ${shortcut}.`,
      'Without the shortcut, the same answer comes from 5050 − J, which works for any n.',
    ],
    javaOutput: [
      `  n = ${n}, full sum S = ${S}`,
      `  recited count = ${recited.length}, recited sum J = ${J}`,
      `  missing number = S - J = ${S} - ${J} = ${found}`,
      ...(shortcutApplies ? [`  shortcut: last two digits of J = ${String(j).padStart(2, '0')} -> ${shortcut}`] : []),
    ].join('\n'),
  });
}

export const p51: PuzzleLogic<P51Draft, P51Input> = {
  defaultDraft: { n: 100, missing: 37 },
  presets: [
    { label: 'Book default (1..100, missing 37)', draft: { n: 100, missing: 37 } },
    { label: 'Shortcut wrap-around (missing 73)', draft: { n: 100, missing: 73 } },
    { label: 'Boundary (missing 50)', draft: { n: 100, missing: 50 } },
    { label: 'Small case (1..10, missing 6)', draft: { n: 10, missing: 6 } },
  ],
  parse,
  solve,
};
