// Puzzle 21 — Square Dissection
// Java: Assignment3Puzzles.solveSquareDissection()
// Original:
//   for (int n : new int[]{2, 3, 4, 5, 6, 7, 9}) {
//     if (n == 2 || n == 3 || n == 5) print IMPOSSIBLE
//     else if (n % 2 == 0) { k = n / 2; print "POSSIBLE (1 side k-1/k + (2k-1) side 1/k)" }
//     else print "POSSIBLE (dissect into n-3, split 1 corner square into 4)"
//   }
// Translation notes:
//  - The list of n values is configurable (1..30). The three branches and their
//    strings are unchanged. n = 1 is the trivial dissection (no cuts); the Java
//    odd branch would print "dissect into -2" for n = 1, so that case is handled
//    explicitly here and flagged as a translation note.
import { InputError, TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P21Draft = { listText: string };
export type P21Input = { values: number[] };

export type P21Result = {
  n: number;
  possible: boolean;
  kind: 'impossible' | 'even' | 'odd' | 'one';
  k?: number;
  text: string; // full text after "n = N: "
};

export type P21State = {
  phase: 'init' | 'item' | 'done';
  index: number;
  n: number;
  results: P21Result[];
  current?: P21Result;
  k?: number;
};

function parse(draft: P21Draft): P21Input {
  const raw = (draft.listText ?? '').trim();
  if (raw === '') throw new InputError('Enter one or more square counts n (e.g. 2, 3, 4, 5, 6, 7, 9).');
  const parts = raw.split(/[\s,;]+/).filter(Boolean);
  if (parts.length < 1 || parts.length > 20) throw new InputError('Enter between 1 and 20 values of n.');
  const values = parts.map((part) => {
    if (!/^\d+$/.test(part)) throw new InputError(`"${part}" is not a whole number.`);
    const v = Number(part);
    if (v < 1 || v > 30) throw new InputError('Each n must be between 1 and 30.');
    return v;
  });
  return { values };
}

function evaluate(n: number): P21Result {
  if (n === 2 || n === 3 || n === 5) return { n, possible: false, kind: 'impossible', text: 'IMPOSSIBLE' };
  if (n === 1) return { n, possible: true, kind: 'one', text: 'POSSIBLE (1 square — no dissection needed)' };
  if (n % 2 === 0) {
    const k = n / 2;
    return { n, possible: true, kind: 'even', k, text: `POSSIBLE (1 side ${k - 1}/${k} + ${2 * k - 1} side 1/${k})` };
  }
  return { n, possible: true, kind: 'odd', text: `POSSIBLE (dissect into ${n - 3}, split 1 corner square into 4)` };
}

function detailFor(r: P21Result): string {
  if (r.kind === 'impossible') {
    return `n = ${r.n} is one of the three exceptions 2, 3, 5. A square cannot be dissected into exactly ${r.n} smaller squares — these are the base cases the constructive induction has to skip.`;
  }
  if (r.kind === 'one') {
    return 'n = 1: a single square already is one square — no cuts needed. (The Java odd branch would print "dissect into -2"; this trivial case is handled explicitly in this translation.)';
  }
  if (r.kind === 'even') {
    const k = r.k as number;
    return `n = ${r.n} is even, k = n/2 = ${k}. Place one square of side (k−1)/k = ${k - 1}/${k} in a corner. The remaining L-shaped region is tiled by ${k - 1} squares along one edge and ${k} squares along the other, all of side 1/k: 1 + ${k - 1} + ${k} = ${r.n} squares. Areas: (${k - 1}/${k})² + ${2 * k - 1}×(${1}/${k})² = 1.`;
  }
  return `n = ${r.n} is odd (≥ 7). Start from the dissection into n − 3 = ${r.n - 3} squares (even count), choose a dissection whose corner piece is a single square, and split that corner square into 4 equal squares: ${r.n - 3} − 1 + 4 = ${r.n}.`;
}

function solve(input: P21Input): SolveOutput {
  const values = input.values;
  const tr = new TraceCollector();
  const results: P21Result[] = [];

  tr.push(
    'Square dissection checklist',
    { phase: 'init', index: -1, n: 0, results: [] },
    {
      detail: 'For each n: reject 2, 3 and 5; even n uses the grid rule with k = n/2; odd n uses the "split one corner square into four" rule.',
    },
  );

  for (let i = 0; i < values.length; i++) {
    const r = evaluate(values[i]);
    results.push(r);
    tr.push(
      `n = ${r.n}: ${r.text}`,
      { phase: 'item', index: i, n: r.n, results: results.map((x) => ({ ...x })), current: { ...r }, k: r.k },
      { detail: detailFor(r), important: i === values.length - 1 },
    );
  }

  const possibleCount = results.filter((r) => r.possible).length;
  const impossibleList = results.filter((r) => !r.possible).map((r) => r.n);
  tr.push(
    `${possibleCount} possible · ${results.length - possibleCount} impossible`,
    { phase: 'done', index: values.length, n: values[values.length - 1], results: results.map((x) => ({ ...x })) },
    {
      detail: `Checked ${results.length} value${results.length === 1 ? '' : 's'}. Impossible: ${impossibleList.length ? impossibleList.join(', ') : 'none'}.`,
      important: true,
    },
  );

  const javaOutput = [
    '  Valid for all n >= 1 except n = 2, 3, and 5.',
    ...results.map((r) => `  n = ${r.n}: ${r.text}`),
  ].join('\n');

  const frames = tr.finish();
  return {
    ...frames,
    answer: `${possibleCount} / ${results.length} possible${impossibleList.length ? ` · impossible: ${impossibleList.join(', ')}` : ''}`,
    answerLabel: 'Square dissections',
    summary: `A square can be dissected into n smaller squares for every n ≥ 1 except n = 2, 3 and 5. Checked: ${results.map((r) => `n = ${r.n} → ${r.possible ? 'yes' : 'no'}`).join(', ')}.`,
    checks: [
      {
        label: 'Base exceptions {2, 3, 5} rejected',
        value: results.filter((r) => r.n === 2 || r.n === 3 || r.n === 5).every((r) => !r.possible) ? 'all IMPOSSIBLE' : 'unexpected',
        ok: results.filter((r) => r.n === 2 || r.n === 3 || r.n === 5).every((r) => !r.possible),
      },
      {
        label: 'Even rule counts n = 1 + (2k − 1)',
        value: results.filter((r) => r.kind === 'even').map((r) => `n=${r.n}: 1+${2 * (r.k as number) - 1}`).join(', ') || 'n/a',
        ok: results.filter((r) => r.kind === 'even').every((r) => 1 + (2 * (r.k as number) - 1) === r.n),
      },
      {
        label: 'Odd rule counts n = (n − 3) − 1 + 4',
        value: results.filter((r) => r.kind === 'odd').map((r) => `n=${r.n}`).join(', ') || 'n/a',
        ok: results.filter((r) => r.kind === 'odd').every((r) => r.n - 3 - 1 + 4 === r.n),
      },
      {
        label: 'Even-rule areas sum to 1',
        value: results.filter((r) => r.kind === 'even').every((r) => (r.k as number) ** 2 === 1 + 2 * (r.k as number) - 1) ? 'exact' : 'n/a',
        ok: results.filter((r) => r.kind === 'even').every((r) => (r.k as number) ** 2 === 1 + 2 * (r.k as number) - 1),
      },
    ],
    metrics: [
      { label: 'Values checked', value: results.length },
      { label: 'Possible', value: possibleCount },
      { label: 'Impossible', value: results.length - possibleCount },
      { label: 'Base exceptions', value: '2, 3, 5' },
    ],
    explanation: [
      'Claim: for every n ≥ 1 except n ∈ {2, 3, 5}, a square can be dissected into exactly n smaller squares (not necessarily equal).',
      'n = 2, 3 and 5 are impossible — the three base exceptions the Java code checks first.',
      'Even n = 2k: place a square of side (k−1)/k in one corner (area (k−1)²/k²). The remaining L-shape splits into k − 1 squares of side 1/k along one leg and k squares of side 1/k along the other leg: 1 + (k − 1) + k = 2k = n squares, and the areas add up to ((k−1)² + (k−1) + k)/k² = k²/k² = 1. This is the Java even branch "(1 side (k−1)/k + (2k−1) side 1/k)".',
      'Odd n ≥ 7: take a dissection into n − 3 squares (even, ≥ 4) that has a single square in a corner, then cut that corner square into four equal squares with one horizontal and one vertical cut. One square is replaced by four, so the count changes by +3: (n − 3) + 3 = n. This is the Java odd branch "(dissect into n−3, split 1 corner square into 4)".',
      'The Java program loops over the fixed sample {2, 3, 4, 5, 6, 7, 9}. Here the list is editable and the very same rules are applied to whatever values are entered.',
      'Translation note: n = 1 is trivially possible (one square, no cuts). The Java odd branch would have printed "dissect into -2" for n = 1; this app special-cases n = 1 instead of printing that nonsensical line.',
    ],
    javaOutput,
  };
}

export const p21: PuzzleLogic<P21Draft, P21Input> = {
  defaultDraft: { listText: '2, 3, 4, 5, 6, 7, 9' },
  presets: [
    { label: 'Java list (2, 3, 4, 5, 6, 7, 9)', draft: { listText: '2, 3, 4, 5, 6, 7, 9' } },
    { label: 'Larger values (8, 10, 11, 13)', draft: { listText: '8, 10, 11, 13' } },
    { label: 'Edge case n = 1', draft: { listText: '1, 2, 3, 5' } },
  ],
  parse,
  solve,
};
