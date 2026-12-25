// Book puzzle 57 — Fibonacci's Rabbits Problem
// R(0) = R(1) = 1; each month every pair that is at least two months old
// produces one new pair: R(m) = R(m-1) + R(m-2). After 12 months: R(12) = 233.
import type { PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P57Draft = { months: number };
export type P57Input = { months: number };

function parse(draft: P57Draft): P57Input {
  return { months: reqInt(draft.months, 'number of months', 1, 30) };
}

function tableView(history: number[][], months: number): ViewSpec {
  const last = history[history.length - 1];
  return {
    kind: 'table',
    label: 'Rabbit pairs at the end of each month',
    colHeaders: ['month m', 'pairs R(m)', 'new pairs R(m−1)'],
    rowHeaders: history.map((r) => `m = ${r[0]}`),
    rows: history.map((r) => [r[1], r[2]]),
    highlight: history.length ? [[history.length - 1, 0]] : [],
    stats: [
      { label: 'Month', value: `${last[0]} / ${months}` },
      { label: 'Pairs now', value: last[1] },
      { label: 'Added this month', value: last[2] },
    ],
    note: 'Each row adds the pairs that existed two months earlier (those pairs are now old enough to breed) to last month’s total.',
  };
}

function solve(input: P57Input) {
  const months = input.months;
  const tr = new BookTrace();
  let prev2 = 1; // R(0)
  let prev1 = 1; // R(1)
  const history: number[][] = [[0, 1, 0], [1, 1, 0]];

  tr.push(
    'Month 0: one newborn pair',
    tableView(history.slice(0, 1), months),
    'Start with one newborn pair. It is not fertile during its first month of life, so at the end of month 1 there is still just one pair.',
  );

  if (months >= 1) {
    tr.push(
      'Month 1: still one pair',
      tableView(history.slice(0, 2), months),
      'The initial pair is now one month old (not yet fertile). R(0) = 1, R(1) = 1. From month 2 onward every pair that is at least two months old gives birth to one new pair each month.',
      months === 1,
    );
  }

  for (let m = 2; m <= months; m++) {
    const cur = prev1 + prev2;
    history.push([m, cur, prev2]);
    tr.push(
      `Month ${m}: ${prev1} + ${prev2} = ${cur} pairs`,
      tableView(history, months),
      `R(${m}) = R(${m - 1}) + R(${m - 2}) = ${prev1} + ${prev2} = ${cur}. The ${prev2} pairs alive at month ${m - 2} are now mature and each produces one new pair; the ${prev1} pairs from last month are still there.`,
      m === months,
    );
    prev2 = prev1;
    prev1 = cur;
  }

  const final = prev1;
  // Independent check: Fibonacci F(m+1) with F(1)=F(2)=1.
  let a = 1, b = 1;
  for (let i = 1; i < months; i++) [a, b] = [b, a + b];
  const canon = months === 0 ? 1 : b;

  tr.push(
    `After ${months} month${months === 1 ? '' : 's'}: ${final} pairs`,
    {
      kind: 'numbers',
      label: months === 12 ? 'After a year (12 months)' : `After ${months} months`,
      items: [
        { value: final, label: months === 12 ? 'pairs after 12 months' : `pairs after ${months} months`, tone: 'acid' },
        { value: `R(${months})`, label: 'recurrence value' },
        { value: final * 2, label: 'individual rabbits', tone: 'sky' },
      ],
      stats: [
        { label: 'Months', value: months },
        { label: 'Pairs', value: final },
        { label: 'Rabbits', value: final * 2 },
        { label: 'Equals Fibonacci F(m+1)', value: final === canon ? 'yes' : 'no' },
      ],
      note: `Each pair is one male and one female, so ${final} pairs are ${final * 2} rabbits. R(m) is the standard Fibonacci number F(m+1) with F(1) = F(2) = 1.`,
    },
    `The sequence of pairs is 1, 1, 2, 3, 5, 8, … . R(${months}) = ${final}${months === 12 ? ', the book’s answer for a year: 233 pairs' : ''}.`,
    true,
  );

  return bookResult(tr, {
    answer: `${final} pairs (${final * 2} rabbits) after ${months} month${months === 1 ? '' : 's'}`,
    answerLabel: months === 12 ? 'Rabbits after one year' : 'Rabbit pairs',
    summary: `If R(m) is the number of pairs at the end of month m, then R(0) = R(1) = 1 and R(m) = R(m − 1) + R(m − 2) because the pairs alive two months ago each produce a new pair. For ${months} month${months === 1 ? '' : 's'} the recurrence gives ${final} pairs (${final * 2} individual rabbits)${months === 12 ? ' — 233 pairs in the book’s one-year question' : ''}.`,
    checks: [
      check('Base cases R(0) = R(1) = 1', `${history[0][1]}, ${history[1][1]}`, history[0][1] === 1 && history[1][1] === 1),
      check('Every month satisfies R(m) = R(m−1) + R(m−2)', history.slice(2).map((r) => r[1]).join(', ') || 'n/a', history.every((r, i) => i < 2 || r[1] === history[i - 1][1] + history[i - 2][1])),
      check('R(m) equals Fibonacci F(m+1)', `${final} = ${canon}`, final === canon),
      ...(months === 12 ? [check('Book’s one-year value', '233', final === 233)] : []),
    ],
    metrics: [
      { label: 'Months', value: months },
      { label: 'Pairs R(months)', value: final },
      { label: 'Individual rabbits', value: final * 2 },
      { label: 'Fibonacci index', value: `F(${months + 1})` },
    ],
    explanation: [
      'Let R(m) be the number of rabbit pairs at the end of month m. Initially R(0) = 1.',
      'A pair is not fertile during its first month. So during month 1 nothing is born: R(1) = 1.',
      'At the end of any month m ≥ 2, the population consists of the pairs that were already alive at the end of month m − 1 (R(m − 1) pairs) plus one newly born pair for every pair that was alive at the end of month m − 2 (R(m − 2) newborns, since those pairs are now at least two months old).',
      'Therefore R(m) = R(m − 1) + R(m − 2) with R(0) = R(1) = 1. The sequence is 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, … — the Fibonacci numbers shifted by one index: R(m) = F(m + 1) with F(1) = F(2) = 1.',
      'After 12 months: R(12) = 233 pairs, i.e. 466 individual rabbits. If one counts the initial month as month 1 instead (a common off-by-one), the number at “12 months” is R(11) = 144, so the convention must be stated.',
      `The loop computes R(1) … R(${months}) iteratively: O(${months}) additions and O(1) memory (the table is only kept for the trace).`,
    ],
    javaOutput: [
      ...history.slice(2).map((r) => `  Month ${r[0]}: R(${r[0]}) = ${r[1]}`),
      `  Pairs after ${months} month(s): ${final}`,
      `  Individual rabbits: ${final * 2}`,
    ].join('\n'),
  });
}

export const p57: PuzzleLogic<P57Draft, P57Input> = {
  defaultDraft: { months: 12 },
  presets: [
    { label: 'Book question — one year (12 months → 233)', draft: { months: 12 } },
    { label: 'Half a year (6 months → 13)', draft: { months: 6 } },
    { label: 'Start of month 2 (→ 2 pairs)', draft: { months: 2 } },
    { label: 'Two years (24 months → 75025)', draft: { months: 24 } },
  ],
  parse,
  solve,
};
