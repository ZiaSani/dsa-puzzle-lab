// Book puzzle 55 — Odometer Puzzle
// A d-digit odometer runs through 000...0 to 999...9 (d = 6 in the book).
// (a) Readings with at least one digit 1: 10^d - 9^d (count the complement).
// (b) Total number of 1 digits displayed: d * 10^(d-1) (each of the d positions
//     shows 1 in exactly one tenth of the 10^d readings).
import type { PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P55Draft = { digits: number };
export type P55Input = { digits: number };

function parse(draft: P55Draft): P55Input {
  return { digits: reqInt(draft.digits, 'number of odometer digits', 1, 8) };
}

function fmt(n: number): string {
  return n.toLocaleString('en-US');
}

function table(rows: number[][], d: number, pow10: number): ViewSpec {
  return {
    kind: 'table',
    label: 'Counting digit 1 position by position',
    colHeaders: ['digit position', 'readings with 1 here', 'running total of 1s'],
    rowHeaders: rows.map((r) => `pos ${r[0]}`),
    rows: rows.map((r) => [fmt(r[1]), fmt(r[2])]),
    highlight: rows.length ? [[rows.length - 1, 1]] : [],
    stats: [
      { label: 'Digits d', value: d },
      { label: 'Readings 000…0 to 999…9', value: fmt(pow10) },
      { label: 'Total 1s so far', value: fmt(rows.length ? rows[rows.length - 1][2] : 0) },
    ],
    note: `In each fixed position the digit 1 appears in exactly 1/10 of all ${fmt(pow10)} readings, i.e. ${fmt(pow10 / 10)} times.`,
  };
}

function solve(input: P55Input) {
  const d = input.digits;
  const tr = new BookTrace();
  const pow10 = Math.pow(10, d);
  const noOne = Math.pow(9, d);
  const withOne = pow10 - noOne;
  const perPosition = pow10 / 10;
  const totalOnes = d * perPosition;
  const rows: number[][] = [];

  tr.push(
    'Full odometer range',
    {
      kind: 'numbers',
      label: 'Range',
      items: [
        { value: `${'0'.repeat(d)} – ${'9'.repeat(d)}`, label: 'readings' },
        { value: fmt(pow10), label: `10^${d} readings` },
        { value: fmt(noOne), label: `readings avoiding digit 1: 9^${d}` },
      ],
      stats: [
        { label: 'Digits', value: d },
        { label: 'Total readings', value: fmt(pow10) },
        { label: 'Readings with no 1', value: fmt(noOne) },
        { label: 'Readings with at least one 1', value: fmt(withOne) },
      ],
      note: 'For part (a) it is easier to count the complement: a reading with no digit 1 has 9 choices (0,2,3,…,9) in each position.',
    },
    `Part (a): count readings with no 1 at all. Each of the ${d} positions has 9 allowed digits (everything except 1), so 9^${d} = ${fmt(noOne)} readings avoid the digit 1. Subtract from the 10^${d} = ${fmt(pow10)} readings in total: ${fmt(withOne)}.`,
    true,
  );

  for (let p = 1; p <= d; p++) {
    rows.push([p, perPosition, perPosition * p]);
    tr.push(
      `Position ${p}: digit 1 appears in ${fmt(perPosition)} readings`,
      table(rows, d, pow10),
      `Fix position ${p} to the digit 1. The other ${d - 1} positions are free, giving 10^${d - 1} = ${fmt(perPosition)} readings. Adding over positions counts each reading once per 1 it contains — exactly what part (b) asks for.`,
      p === d,
    );
  }

  tr.push(
    `Total number of 1s displayed: ${fmt(totalOnes)}`,
    {
      kind: 'numbers',
      label: 'Both answers',
      items: [
        { value: fmt(withOne), label: 'readings containing at least one 1', tone: 'sky' },
        { value: fmt(totalOnes), label: 'total 1 digits displayed', tone: 'acid' },
        { value: `${d} · 10^${d - 1}`, label: 'formula for total 1s' },
      ],
      stats: [
        { label: '10^d − 9^d', value: fmt(withOne) },
        { label: 'd · 10^(d−1)', value: fmt(totalOnes) },
        { label: 'Table total', value: fmt(rows[rows.length - 1][2]) },
        { label: 'Both methods agree', value: rows[rows.length - 1][2] === totalOnes ? 'yes' : 'no' },
      ],
      note: `Part (a) ${fmt(withOne)} readings; part (b) ${fmt(totalOnes)} ones. Note 101,111 counts five times toward the total, exactly as the book requires.`,
    },
    `Part (b): each position contributes ${fmt(perPosition)} ones, so over ${d} positions the total is ${d} × ${fmt(perPosition)} = ${fmt(totalOnes)}.`,
    true,
  );

  return bookResult(tr, {
    answer: `(a) ${fmt(withOne)} readings · (b) ${fmt(totalOnes)} ones displayed`,
    answerLabel: 'Odometer counts',
    summary: `A ${d}-digit odometer has 10^${d} = ${fmt(pow10)} readings. Of these, 9^${d} = ${fmt(noOne)} avoid the digit 1, so ${fmt(withOne)} readings contain at least one 1. Counting ones by position, each of the ${d} positions shows 1 in ${fmt(perPosition)} readings, so the total number of displayed 1s is ${fmt(totalOnes)}.`,
    checks: [
      check('Readings avoiding 1 = 9^d', `${fmt(noOne)}`, noOne === Math.pow(9, d)),
      check('With a 1 + avoiding a 1 = all readings', `${fmt(withOne)} + ${fmt(noOne)} = ${fmt(pow10)}`, withOne + noOne === pow10),
      check('Total 1s by positions = d · 10^(d−1)', `${fmt(totalOnes)}`, totalOnes === d * perPosition),
      check('Per-position table sums to the formula', `${fmt(rows[rows.length - 1][2])}`, rows[rows.length - 1][2] === totalOnes),
    ],
    metrics: [
      { label: 'Digits d', value: d },
      { label: 'All readings', value: fmt(pow10) },
      { label: 'Readings with at least one 1', value: fmt(withOne) },
      { label: 'Total 1s displayed', value: fmt(totalOnes) },
    ],
    explanation: [
      'Part (a): instead of counting readings that contain a 1 (allowing multiple 1s, which would double count), count readings that contain none. Each of the d positions can be 0, 2, 3, 4, 5, 6, 7, 8 or 9 — 9 choices — so there are 9^d such readings.',
      'Every reading either avoids 1 or contains at least one 1, so the answer to (a) is 10^d − 9^d. For d = 6: 1,000,000 − 531,441 = 468,559.',
      'Part (b): look at one fixed position, say the units digit. As the odometer runs through all 10^d readings, that position equals 1 in exactly 10^(d−1) readings (fix it to 1, the other d − 1 digits are arbitrary).',
      'Summing over the d positions counts a reading once per 1 it contains (101,111 contributes 5), which is precisely the total number of displayed 1s. Hence the answer is d · 10^(d−1). For d = 6: 6 × 100,000 = 600,000.',
      'A common wrong answer to (b) is d · (10^d − 9^d): that counts readings, not individual 1 digits, and misses readings with several 1s.',
      `For d = ${d}: at least one 1 in ${fmt(withOne)} readings, and ${fmt(totalOnes)} ones in total. Complexity: O(d) arithmetic, or O(1) with the closed forms; O(d) space for the position table in the trace.`,
    ],
    javaOutput: [
      `  d = ${d}, readings from ${'0'.repeat(d)} to ${'9'.repeat(d)}`,
      `  readings with at least one digit 1 = 10^${d} - 9^${d} = ${pow10} - ${noOne} = ${withOne}`,
      ...rows.map((r) => `  position ${r[0]}: ${r[1]} ones (running total ${r[2]})`),
      `  total number of 1 digits = ${d} * 10^${d - 1} = ${totalOnes}`,
    ].join('\n'),
  });
}

export const p55: PuzzleLogic<P55Draft, P55Input> = {
  defaultDraft: { digits: 6 },
  presets: [
    { label: 'Book default (6 digits)', draft: { digits: 6 } },
    { label: '2-digit counter (00–99)', draft: { digits: 2 } },
    { label: '3-digit counter (000–999)', draft: { digits: 3 } },
    { label: '1 digit (0–9)', draft: { digits: 1 } },
  ],
  parse,
  solve,
};
