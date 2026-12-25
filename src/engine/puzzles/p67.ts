// Book puzzle 67 — Averaging Down
// One vessel holds amount a of liquid, the others are empty. One operation
// chooses two vessels and replaces both amounts by their average. What is the
// smallest positive amount that can be obtained?
// Answer: a / 2^(V-1). Upper bound: repeatedly average the vessel holding the
// smallest positive amount with an empty vessel, halving it each time (uses one
// fresh empty vessel per step, so V-1 halvings). Lower bound: averaging two
// positive amounts cannot go below their minimum, and averaging with 0 halves.
// Inductively, creating a positive amount < a/2^(V-1) would require using an
// empty vessel at each halving step, but only V-1 vessels can be emptied/used.
// The trace stores exact fractions.
import type { PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { frac, reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P67Draft = { a: number; vessels: number };
export type P67Input = { a: number; vessels: number };

type Q = { n: number; d: number };

function gcd(a: number, b: number): number {
  a = Math.abs(a); b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}
function q(n: number, d = 1): Q {
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}
function fmt(x: Q): string {
  return frac(x.n, x.d);
}
function add(a: Q, b: Q): Q {
  return q(a.n * b.d + b.n * a.d, a.d * b.d);
}
function half(a: Q): Q {
  return q(a.n, a.d * 2);
}
function equalQ(a: Q, b: Q): boolean {
  return a.n * b.d === b.n * a.d;
}

function parse(draft: P67Draft): P67Input {
  return {
    a: reqInt(draft.a, 'initial amount a', 1, 1000),
    vessels: reqInt(draft.vessels, 'number of vessels', 2, 10),
  };
}

function vesselsView(amounts: Q[], step: number, total: number, active: number | null, a: number, note: string): ViewSpec {
  const positives = amounts.filter((x) => x.n > 0);
  const min = positives.reduce((m, x) => (x.n * m.d < m.n * x.d ? x : m), positives[0]);
  return {
    kind: 'tokens',
    label: 'Vessels and their liquid amounts',
    items: amounts.map((x, i) => ({
      text: fmt(x),
      sub: `vessel ${i + 1}`,
      tone: x.n === 0 ? ('muted' as const) : active === i ? ('acid' as const) : ('sky' as const),
      ring: active === i,
      mark: x.n === 0 ? undefined : x.n * min.d === min.n * x.d ? 'min' : undefined,
    })),
    columns: Math.min(5, amounts.length),
    stats: [
      { label: 'Operation', value: `${step} / ${total}` },
      { label: 'Smallest positive amount', value: fmt(min) },
      { label: 'Non-empty vessels', value: `${positives.length} / ${amounts.length}` },
      { label: 'Formula a / 2^(V−1)', value: frac(a, Math.pow(2, amounts.length - 1)) },
    ],
    note,
  };
}

function solve(input: P67Input) {
  const { a, vessels } = input;
  const tr = new BookTrace();
  const V = vessels;
  const amounts: Q[] = [{ n: a, d: 1 }, ...Array.from({ length: V - 1 }, () => ({ n: 0, d: 1 }))];
  const formula = q(a, Math.pow(2, V - 1));
  const total = V - 1;
  const log: string[] = [];

  tr.push(
    'One vessel holds a, the others are empty',
    vesselsView(amounts, 0, total, null, a, `Initially vessel 1 holds a = ${a}; vessels 2..${V} are empty. One operation picks any two vessels and replaces both amounts by their average.`),
    `Total liquid = ${a}. With V = ${V} vessels, the book's algorithm will halve the smallest positive amount exactly V − 1 = ${total} time${total === 1 ? '' : 's'}, using one fresh empty vessel per halving.`,
    true,
  );

  // Each step i (1..V-1): average vessel i (0-based i-1) with vessel i+1 (0-based i, currently empty).
  for (let i = 1; i < V; i++) {
    const left = i - 1;
    const right = i; // empty before this operation
    const beforeRight = amounts[right];
    const avg = half(add(amounts[left], amounts[right]));
    amounts[left] = avg;
    amounts[right] = avg;
    log.push(`avg(v${left + 1}, v${right + 1}) = ${fmt(avg)}`);
    const before = add(avg, avg);
    tr.push(
      `Operation ${i}: average vessel ${left + 1} (${fmt(before)}) with empty vessel ${right + 1} → ${fmt(avg)} each`,
      vesselsView(amounts, i, total, right, a, `Vessel ${left + 1} held ${fmt(before)}; vessel ${right + 1} was empty. Their average is (${fmt(before)} + 0)/2 = ${fmt(avg)}, placed in both vessels. The smallest positive amount has been halved for the ${i}${i === 1 ? 'st' : i === 2 ? 'nd' : i === 3 ? 'rd' : 'th'} time.`),
      `Average ${fmt(before)} with 0: both vessels become ${fmt(avg)}. Vessel ${left + 1} is drained to ${fmt(avg)}, vessel ${right + 1} now holds ${fmt(avg)} and can be paired with the next empty vessel.`,
      i === total,
    );
  }

  const minPositive = amounts.reduce((m, x) => (x.n > 0 && x.n * m.d < m.n * x.d ? x : m), amounts[0]);
  tr.push(
    `Smallest positive amount = ${fmt(minPositive)} = a / 2^${V - 1}`,
    {
      kind: 'numbers',
      label: 'Smallest positive amount',
      items: [
        { value: fmt(minPositive), label: `a / 2^${V - 1}`, tone: 'acid' },
        { value: a, label: 'initial amount a' },
        { value: V - 1, label: 'halvings (operations)', tone: 'sky' },
      ],
      stats: [
        { label: 'Vessels V', value: V },
        { label: 'Smallest positive', value: fmt(minPositive) },
        { label: 'Decimal value', value: (minPositive.n / minPositive.d).toString() },
        { label: 'Vessels holding it', value: amounts.filter((x) => equalQ(x, minPositive)).length },
      ],
      note: `After ${V - 1} operations the vessels hold [${amounts.map(fmt).join(', ')}]; the last two hold ${fmt(minPositive)} each and total liquid = ${fmt(amounts.reduce(add, { n: 0, d: 1 }))} = a.`,
    },
    `With V − 1 = ${V - 1} halvings, the smallest positive amount is a/2^(V−1) = ${a}/2^${V - 1} = ${fmt(formula)}. No strategy can do better: reducing a positive amount requires averaging a current minimum positive amount with 0, and each such step consumes an empty vessel.`,
    true,
  );

  return bookResult(tr, {
    answer: `Smallest positive amount = ${fmt(formula)} = a / 2^${V - 1}`,
    answerLabel: 'Averaging down',
    summary: `Repeatedly average the smallest positive amount with an empty vessel. Each operation halves it, and there are V − 1 fresh empty vessels to use, so the process reaches a/2^(V−1) = ${a}/2^${V - 1} = ${fmt(formula)}. Averaging two positive amounts never drops below their minimum, so this is the smallest possible positive amount.`,
    checks: [
      check('Operations used = V − 1', `${total} = ${V - 1}`, total === V - 1),
      check('Every operation averaged two vessels and set both to their mean', `${log.length} operations`, log.length === total),
      check('Smallest positive amount = a / 2^(V−1)', `${fmt(minPositive)} = ${fmt(formula)}`, equalQ(minPositive, formula)),
      check('Last two vessels hold the minimum a / 2^(V−1)', amounts.map(fmt).join(', '), equalQ(amounts[V - 2], formula) && equalQ(amounts[V - 1], formula)),
      check('Total liquid is conserved', `${amounts.map(fmt).join(' + ')} = ${fmt(amounts.reduce(add, { n: 0, d: 1 }))} = ${a}`, equalQ(amounts.reduce(add, { n: 0, d: 1 }), { n: a, d: 1 })),
    ],
    metrics: [
      { label: 'Initial amount a', value: a },
      { label: 'Vessels V', value: V },
      { label: 'Operations', value: total },
      { label: 'Smallest positive amount', value: fmt(formula) },
      { label: 'Decimal value', value: (formula.n / formula.d).toString() },
    ],
    explanation: [
      'Upper bound (algorithm): keep one vessel holding the current smallest amount x and one empty vessel. Averaging them replaces both by x/2. The vessel that was holding x now holds x/2 and can serve as the “smallest” source for the next step, while a fresh empty vessel is used each time. With V vessels this can be repeated V − 1 times: the last two vessels hold a/2^(V−1), while the earlier vessels keep a/2, a/4, …, a/2^(V−2).',
      'Lower bound: call a vessel “marked” if at some moment it holds the minimum positive amount ever produced so far. To produce a positive amount smaller than every previous positive amount, an operation must average a positive vessel with an empty vessel: averaging two positive amounts x, y ≥ m gives (x + y)/2 ≥ m, and averaging zeros gives 0.',
      'Each time the record minimum is strictly lowered, an empty vessel is needed to halve the current minimum. Afterwards only the two vessels just used hold the new minimum; to lower it again one of them must be averaged with another empty vessel, so a fresh empty vessel is consumed at every halving. Starting with V − 1 empty vessels, the minimum can be halved at most V − 1 times; the remaining non-empty vessels hold larger amounts (a/2, a/4, …) from earlier steps.',
      'Starting from a, after at most V − 1 halvings the smallest positive amount is at least a/2^(V−1). The algorithm attains exactly this value, so it is optimal.',
      'Why not average the smallest with zero in some other order? Any extra operation that averages two non-empty vessels or two empty vessels wastes an operation without lowering the minimum, and there are only V − 1 empties to spend.',
      `For a = ${a}, V = ${V}: a/2^(V−1) = ${a}/2^${V - 1} = ${fmt(formula)} ≈ ${(formula.n / formula.d).toFixed(6)}. The trace records exact fractions to avoid rounding.`,
      'Complexity: V − 1 operations; exact rational arithmetic stays cheap because every denominator is a power of two dividing 2^(V−1).',
    ],
    javaOutput: [
      `  a = ${a}, vessels = ${V}`,
      ...log.map((l, i) => `  operation ${i + 1}: ${l}`),
      `  smallest positive amount = a / 2^${V - 1} = ${a} / ${Math.pow(2, V - 1)} = ${fmt(formula)}`,
    ].join('\n'),
  });
}

export const p67: PuzzleLogic<P67Draft, P67Input> = {
  defaultDraft: { a: 16, vessels: 10 },
  presets: [
    { label: 'Book-sized case (a = 16, 10 vessels → 1/32)', draft: { a: 16, vessels: 10 } },
    { label: 'Small case (a = 16, 4 vessels → 2)', draft: { a: 16, vessels: 4 } },
    { label: 'Two vessels (a = 10 → 5)', draft: { a: 10, vessels: 2 } },
    { label: 'Odd starting amount (a = 3, 5 vessels → 3/16)', draft: { a: 3, vessels: 5 } },
  ],
  parse,
  solve,
};
