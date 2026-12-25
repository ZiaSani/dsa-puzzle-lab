// Book puzzle 53 — Fake-Coin Detection with a Spring Scale
// n > 1 coins: n-1 genuine (known weight g), one fake of a different weight.
// The spring scale gives the exact total weight. Weigh ceil(k/2) candidates:
// total == m*g means the fake is among the unweighed coins; any other total
// means it is in the weighed group. Each weighing halves the candidates, so
// ceil(log2 n) weighings are necessary and sufficient in the worst case.
import { InputError, type PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { ceilLog2, reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P53Draft = { n: number; fake: number; genuine: number; fakeWeight: number };
export type P53Input = P53Draft;

function parse(draft: P53Draft): P53Input {
  const n = reqInt(draft.n, 'number of coins', 2, 64);
  const fake = reqInt(draft.fake, 'fake coin position', 1, n);
  const genuine = reqInt(draft.genuine, 'genuine weight', 1, 50);
  const fakeWeight = reqInt(draft.fakeWeight, 'fake weight', 1, 100);
  if (fakeWeight === genuine) throw new InputError('The fake coin must have a different weight from a genuine coin.');
  return { n, fake, genuine, fakeWeight };
}

function rangeText(a: number[], max = 8): string {
  if (a.length <= max) return a.join(', ');
  return `${a.slice(0, max).join(', ')} … (${a.length} coins)`;
}

function weighView(
  candidates: number[],
  group: number[],
  rest: number[],
  total: number,
  genuine: number,
  expected: number,
  note: string,
  stats: { label: string; value: string | number }[],
): ViewSpec {
  return {
    kind: 'pans',
    label: 'Spring scale weighing',
    pans: [
      {
        label: `On the scale: coins ${rangeText(group)}`,
        items: group.map((c) => ({ text: String(c), tone: c === candidates[0] && group.length === candidates.length ? 'acid' : 'sky' })),
        weight: `scale reads ${total}`,
      },
      {
        label: `Left aside: ${rest.length} coin${rest.length === 1 ? '' : 's'}`,
        items: rest.map((c) => ({ text: String(c), tone: 'muted' })),
        weight: `all genuine would be ${rest.length} × ${genuine}`,
      },
    ],
    verdict: total === expected ? `${total} = ${group.length} × ${genuine} → fake is NOT on the scale` : `${total} ≠ ${expected} → fake IS on the scale`,
    verdictTone: total === expected ? 'sky' : 'acid',
    stats,
    note,
  };
}

function solve(input: P53Input) {
  const { n, fake, genuine, fakeWeight } = input;
  const tr = new BookTrace();
  const bound = ceilLog2(n);
  let candidates = Array.from({ length: n }, (_, i) => i + 1);
  let weighings = 0;
  const history: { k: number; group: number[]; total: number; inside: boolean; after: number }[] = [];

  tr.push(
    'Candidate set: all coins',
    {
      kind: 'tokens',
      label: `${n} coins, one fake`,
      items: candidates.map((c) => ({ text: String(c), tone: 'muted' as const })),
      columns: 12,
      stats: [
        { label: 'Coins', value: n },
        { label: 'Genuine weight', value: genuine },
        { label: 'Weighings so far', value: 0 },
        { label: 'Worst-case bound ⌈log₂ n⌉', value: bound },
      ],
      note: `One coin weighs ${fakeWeight} instead of ${genuine}; the spring scale shows the exact total of whatever is placed on it.`,
    },
    `There are ${n} suspects. A spring scale returns an exact total, so weighing m coins tells us whether the fake is among those m coins. Halving the suspects each time needs at most ceil(log2 ${n}) = ${bound} weighings.`,
  );

  while (candidates.length > 1) {
    weighings++;
    const m = Math.ceil(candidates.length / 2);
    const group = candidates.slice(0, m);
    const rest = candidates.slice(m);
    const containsFake = group.includes(fake);
    const total = (m - 1) * genuine + (containsFake ? fakeWeight : genuine);
    const expected = m * genuine;
    const inside = total !== expected;
    candidates = inside ? group : rest;
    history.push({ k: weighings, group: [...group], total, inside, after: candidates.length });
    const note = `${candidates.length} candidate${candidates.length === 1 ? '' : 's'} remain${candidates.length === 1 ? `: coin ${candidates[0]}` : ''}. Each possible reading (equal to m·g or not) leaves at most ⌈k/2⌉ survivors, so every weighing halves the search space.`;
    tr.push(
      `Weighing ${weighings}: coins ${rangeText(group)} → scale reads ${total} (genuine would be ${expected})`,
      weighView(
        candidates,
        group,
        rest,
        total,
        genuine,
        expected,
        note,
        [
          { label: 'Weighing', value: `${weighings} / bound ${bound}` },
          { label: 'Coins on scale', value: m },
          { label: 'Scale reading', value: total },
          { label: 'Candidates left', value: candidates.length },
        ],
      ),
      inside
        ? `The reading ${total} differs from ${m} × ${genuine} = ${expected}, so the fake is one of the ${m} weighed coins. Keep those ${candidates.length}.`
        : `The reading ${total} equals ${m} × ${genuine}, so every weighed coin is genuine. The fake is among the ${rest.length} coins left aside; keep those ${candidates.length}.`,
      candidates.length === 1,
    );
  }

  const identified = candidates[0];
  tr.push(
    `Identified: coin ${identified} in ${weighings} weighing${weighings === 1 ? '' : 's'}`,
    {
      kind: 'numbers',
      label: 'Result',
      items: [
        { value: identified, label: 'fake coin', tone: 'acid' },
        { value: weighings, label: 'weighings used' },
        { value: bound, label: 'worst-case bound ⌈log₂ n⌉' },
      ],
      stats: [
        { label: 'Fake coin', value: identified },
        { label: 'Weighings used', value: weighings },
        { label: 'Worst-case bound', value: bound },
        { label: 'Found the fake', value: identified === fake ? 'yes' : 'no' },
      ],
      note: `The weighing schedule depends only on the readings; with the worst-case readings it needs at most ${bound} weighings. This run needed ${weighings}.`,
    },
    `Only coin ${identified} is left as a candidate. The number of suspects went ${[n, ...history.map((h) => h.after)].join(' → ')}, at least halving at each step. The book's strategy is optimal: k weighings with two possible outcomes (the expected total or not) can distinguish at most 2^k coins, so k ≥ ⌈log₂ n⌉.`,
    true,
  );

  return bookResult(tr, {
    answer: `Fake coin = coin ${identified} (${weighings} weighing${weighings === 1 ? '' : 's'})`,
    answerLabel: 'Fake coin found',
    summary: `Weighing half of the candidates each time halves the suspect set. Coin ${identified} is identified in ${weighings} weighing${weighings === 1 ? '' : 's'}; the worst case for ${n} coins is ⌈log₂ ${n}⌉ = ${bound}, which is optimal because each weighing has only two relevant outcomes.`,
    checks: [
      check('Exactly one candidate remains', `coin ${identified}`, candidates.length === 1),
      check('Remaining candidate is the fake coin', `${identified} = ${fake}`, identified === fake),
      check('Weighings used ≤ ⌈log₂ n⌉', `${weighings} ≤ ${bound}`, weighings <= bound),
      check(
        'Candidate set at least halves every weighing',
        [n, ...history.map((h) => h.after)].join(' → '),
        history.every((h, i) => h.after <= Math.ceil((i === 0 ? n : history[i - 1].after) / 2)),
      ),
    ],
    metrics: [
      { label: 'Coins n', value: n },
      { label: 'Fake coin', value: identified },
      { label: 'Weighings used', value: weighings },
      { label: 'Worst-case bound', value: bound },
      { label: 'Genuine weight', value: genuine },
    ],
    explanation: [
      'Put ⌈k/2⌉ of the k remaining suspects on the spring scale and leave the other ⌊k/2⌋ aside.',
      'If the total is exactly m·g, every coin on the scale is genuine, so the fake is among the ⌊k/2⌋ coins left aside.',
      'Any other total means the fake is on the scale, so it is among the ⌈k/2⌉ weighed coins. (The spring scale is exact, so a fake of any weight different from g changes the total.)',
      'Either way the number of candidates drops from k to at most ⌈k/2⌉. Repeating from k = n reaches 1 candidate after at most ⌈log₂ n⌉ weighings.',
      'Optimality: each weighing has only two outcomes that matter for locating the fake (the total is the expected m·g, or it is not). A strategy with t weighings therefore has at most 2^t outcome patterns and cannot distinguish more than 2^t coins, so t ≥ ⌈log₂ n⌉.',
      `For ${n} coins the bound is ⌈log₂ ${n}⌉ = ${bound}; this run located coin ${identified} after ${weighings} weighing${weighings === 1 ? '' : 's'}.`,
      'Complexity: O(⌈log₂ n⌉) weighings; each weighing touches at most half of the remaining candidates.',
    ],
    javaOutput: [
      ...history.map(
        (h) => `  Weighing ${h.k}: coins [${h.group.join(', ')}] -> scale ${h.total} (${h.inside ? 'fake inside' : 'fake outside'})`,
      ),
      `  Fake coin: coin ${identified} in ${weighings} weighing(s) (worst-case bound for n=${n}: ${bound})`,
    ].join('\n'),
  });
}

export const p53: PuzzleLogic<P53Draft, P53Input> = {
  defaultDraft: { n: 12, fake: 5, genuine: 10, fakeWeight: 12 },
  presets: [
    { label: 'Book-sized case (12 coins, fake #5)', draft: { n: 12, fake: 5, genuine: 10, fakeWeight: 12 } },
    { label: 'Power of two (8 coins, fake #8, lighter)', draft: { n: 8, fake: 8, genuine: 10, fakeWeight: 7 } },
    { label: 'Just above a power of two (17 coins, fake #1)', draft: { n: 17, fake: 1, genuine: 5, fakeWeight: 9 } },
    { label: 'Two coins (n = 2, fake #2)', draft: { n: 2, fake: 2, genuine: 3, fakeWeight: 4 } },
  ],
  parse,
  solve,
};
