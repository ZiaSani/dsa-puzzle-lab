// Book puzzle 68 — Digit Sum
// Total digit sum of all integers from 1 to 10^d − 1, then add 1 for 10^d.
// Let S(k) be the digit sum of 1..10^k − 1. S(1) = 45. Going from k−1 to k:
//   - numbers 0..10^(k−1)−1 written with a leading 0 contribute S(k−1) via the lower k−1 digits,
//   - each leading digit 0..9 occurs 10^(k−1) times, contributing 45·10^(k−1).
// So S(k) = 10·S(k−1) + 45·10^(k−1), and S(k) = 45·k·10^(k−1).
// Answer for 1..10^d inclusive is S(d) + 1.
import type { PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P68Draft = { digits: number };
export type P68Input = { digits: number };

function parse(draft: P68Draft): P68Input {
  return { digits: reqInt(draft.digits, 'number of digits d', 1, 8) };
}

function fmt(n: number): string {
  return n.toLocaleString('en-US');
}

function tableView(rows: number[][], d: number, total: number): ViewSpec {
  return {
    kind: 'table',
    label: 'Recurrence S(k) = 10·S(k−1) + 45·10^(k−1)',
    colHeaders: ['k', 'numbers 1..10^k − 1', 'S(k) = digit sum', 'closed form 45·k·10^(k−1)'],
    rowHeaders: rows.map((r) => `k=${r[0]}`),
    rows: rows.map((r) => [fmt(r[1]), fmt(r[2]), fmt(r[3])]),
    highlight: rows.length ? [[rows.length - 1, 2]] : [],
    stats: [
      { label: 'k', value: `${rows.length} / ${d}` },
      { label: 'Digit sum so far', value: fmt(rows[rows.length - 1][2]) },
      { label: 'Closing 10^d adds', value: '+1' },
    ],
    note: 'At level k there are 10^k − 1 positive integers below 10^k. The leading digit 0..9 is used equally often in each of the 10^(k−1) blocks, adding 45·10^(k−1); the trailing k−1 digits contribute S(k−1) once per leading digit, hence 10·S(k−1).',
  };
}

function solve(input: P68Input) {
  const d = input.digits;
  const tr = new BookTrace();
  const rows: number[][] = [];
  let prev = 0;
  let cur = 45;
  const pow10 = (k: number) => Math.pow(10, k);
  const closed = (k: number) => 45 * k * Math.pow(10, k - 1);

  tr.push(
    'Digits 0..9 in one column',
    {
      kind: 'bars',
      label: 'Digit sum of a single block of ten digits 0..9',
      items: Array.from({ length: 10 }, (_, x) => ({ label: String(x), value: x, display: String(x), tone: x === 0 ? 'muted' : 'acid' })),
      max: 9,
      stats: [
        { label: 'Digits d', value: d },
        { label: 'Sum 0+1+…+9', value: 45 },
        { label: 'Range', value: `1 … ${fmt(pow10(d))}` },
      ],
      note: 'Base case S(1) = 1 + 2 + … + 9 + (1+0) = 45. Each additional digit position contributes a fresh copy of 0..9 for every combination of the other digits.',
    },
    `We want the total digit sum from 1 to 10^${d} = ${fmt(pow10(d))} inclusive. Start with one-digit numbers: S(1) = 45. Then build S(2), S(3), …, S(${d}) by adding one digit position at a time.`,
    true,
  );

  for (let k = 1; k <= d; k++) {
    if (k === 1) {
      cur = 45;
      prev = 0;
    } else {
      prev = cur;
      cur = 10 * prev + 45 * pow10(k - 1);
    }
    rows.push([k, pow10(k) - 1, cur, closed(k)]);
    tr.push(
      `k = ${k}: S(${k}) = ${k === 1 ? '45' : `10·${fmt(prev)} + 45·${fmt(pow10(k - 1))}`} = ${fmt(cur)}`,
      tableView(rows, d, cur),
      k === 1
        ? 'One-digit numbers 1..9: S(1) = 45.'
        : `Numbers 0..10^${k}−1 are the 10 blocks b·10^${k - 1} + r (b = 0..9, r = 0..10^${k - 1}−1). The low ${k - 1} digits contribute S(${k - 1}) = ${fmt(prev)} once per block → 10·${fmt(prev)} = ${fmt(10 * prev)}. The leading digits contribute 45 per block, 10^${k - 1} = ${fmt(pow10(k - 1))} blocks → 45·${fmt(pow10(k - 1))} = ${fmt(45 * pow10(k - 1))}. Total ${fmt(cur)}.`,
      k === d,
    );
  }

  const total = cur + 1;
  const closedFinal = closed(d) + 1;
  tr.push(
    `Add the digit sum of 10^${d} (= 1): ${fmt(cur)} + 1 = ${fmt(total)}`,
    {
      kind: 'numbers',
      label: `Digit sum of 1..10^${d} inclusive`,
      items: [
        { value: fmt(cur), label: `S(${d}) = 45·${d}·10^${d - 1} (1 … ${fmt(pow10(d) - 1)})`, tone: 'sky' },
        { value: '+1', label: `digit sum of 10^${d} = 1` },
        { value: fmt(total), label: 'answer', tone: 'acid' },
      ],
      stats: [
        { label: 'Digits d', value: d },
        { label: 'S(d) via recurrence', value: fmt(cur) },
        { label: 'Closed form 45·d·10^(d−1)', value: fmt(closed(d)) },
        { label: 'Including 10^d', value: fmt(total) },
      ],
      note: `The only number left out of S(${d}) is 10^${d} itself; its digit sum is 1. So the requested total is ${fmt(cur)} + 1 = ${fmt(total)}.`,
    },
    `S(${d}) = ${fmt(cur)} by the recurrence; it equals the closed form 45·${d}·10^${d - 1} = ${fmt(closed(d))}. Adding the single 1 digit of 10^${d} gives ${fmt(total)}.`,
    true,
  );

  const opp = d % 2 === 1 && d > 1 ? null : 10 - d; // (unused combinatorial aside)
  void opp;
  return bookResult(tr, {
    answer: `${fmt(total)} — total digit sum of 1..${fmt(pow10(d))}`,
    answerLabel: 'Total digit sum',
    summary: `For 1..10^d − 1 the recurrence S(k) = 10·S(k−1) + 45·10^(k−1) with S(1) = 45 gives S(d) = 45·d·10^(d−1) = ${fmt(closed(d))}. The number 10^${d} contributes one more digit 1, so the final total is ${fmt(total)}.`,
    checks: [
      check('S(1) = 45 (base case)', '45', rows[0][2] === 45),
      check('Recurrence S(k) = 10·S(k−1) + 45·10^(k−1) for all k', rows.map((r) => fmt(r[2])).join(', '), rows.every((r) => r[0] === 1 || r[2] === 10 * rows[r[0] - 2][2] + 45 * pow10(r[0] - 1))),
      check('Recurrence equals closed form 45·k·10^(k−1)', rows.map((r) => fmt(r[2])).join(', '), rows.every((r) => r[2] === r[3] && r[3] === closed(r[0]))),
      check('Including 10^d adds exactly 1', `${fmt(cur)} + 1 = ${fmt(total)}`, total === cur + 1 && total === closedFinal),
      ...(d === 6 ? [check('Book value for one million', '27,000,001', total === 27000001)] : []),
    ],
    metrics: [
      { label: 'Digits d', value: d },
      { label: 'Upper bound 10^d', value: fmt(pow10(d)) },
      { label: 'S(d) excluding 10^d', value: fmt(cur) },
      { label: 'Total digit sum including 10^d', value: fmt(total) },
      { label: 'Closed form 45·d·10^(d−1) + 1', value: fmt(closedFinal) },
    ],
    explanation: [
      'Define S(k) as the total digit sum of all integers from 1 to 10^k − 1 (all positive numbers with at most k digits). The puzzle for one million asks for S(6) + 1, because 10^6 = 1,000,000 has digit sum 1.',
      'Base case: S(1) = 1 + 2 + … + 9 = 45.',
      'Recurrence: consider the numbers 0..10^k − 1 written with exactly k digits, allowing leading zeros. They split into 10 blocks according to the leading digit b = 0..9, each block with 10^(k−1) numbers b·10^(k−1) + r (0 ≤ r < 10^(k−1)).',
      'The low k − 1 digits run through all combinations 0..10^(k−1)−1 once per block, contributing S(k−1) per block → 10·S(k−1) in total. In each block the leading digit contributes b repeated 10^(k−1) times; summing b = 0..9 gives 45·10^(k−1). Leading zeros contribute 0, so S(k) = 10·S(k−1) + 45·10^(k−1).',
      'Closed form: guessing S(k) = 45·k·10^(k−1) and substituting gives 10·45(k−1)10^(k−2) + 45·10^(k−1) = 45(k−1)10^(k−1) + 45·10^(k−1) = 45k·10^(k−1). So by induction S(k) = 45·k·10^(k−1). For k = 6: 45·6·100,000 = 27,000,000.',
      'Finally S(6) + 1 = 27,000,001. A quick sanity check for small k: k = 2 gives S(2) = 900; the numbers 1..99 indeed have digit sum 45 (tens) + 9·45 (ones across ten tens) = 450 + 450 = 900.',
      `For d = ${d} the recurrence step by step gives ${rows.map((r) => fmt(r[2])).join(' → ')}; adding the 10^${d} term gives ${fmt(total)}.`,
      'Complexity: O(d) arithmetic operations with the recurrence (O(1) with the closed form); numbers fit comfortably in 64-bit integers for d ≤ 8 (and in BigInteger beyond).',
    ],
    javaOutput: [
      ...rows.map((r) => `  k=${r[0]}: S(${r[0]}) = ${r[2]} (closed form ${r[3]})`),
      `  S(${d}) + 1 = ${cur} + 1 = ${total}`,
      `  total digit sum from 1 to ${pow10(d)} inclusive = ${total}`,
    ].join('\n'),
  });
}

export const p68: PuzzleLogic<P68Draft, P68Input> = {
  defaultDraft: { digits: 6 },
  presets: [
    { label: 'Book question — one million (d = 6 → 27,000,001)', draft: { digits: 6 } },
    { label: 'Small sanity check (d = 2 → 901)', draft: { digits: 2 } },
    { label: 'Up to 1000 (d = 3 → 13,501)', draft: { digits: 3 } },
    { label: 'Up to 100 million (d = 8)', draft: { digits: 8 } },
  ],
  parse,
  solve,
};
