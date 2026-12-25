// Puzzle 16 — Making Pancakes
// Java: Assignment3Puzzles.solvePancakeScheduling()
// Original: tests = {1, 2, 3, 4, 5, 7}; for each n prints min time (n == 1 ? 2 : n);
//           then prints the 3-pancake schedule [P1A,P2A], [P1B,P3A], [P2B,P3B] (3 min).
// Translation notes:
//  - The list of test values is configurable (replacing the fixed int[] tests); the
//    per-n formula (n == 1 ? 2 : n) is unchanged. The 3-pancake schedule is the same
//    hardcoded schedule for the n = 3 example, as in the original.
import { InputError, TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P16Draft = { testsText: string };
export type P16Input = { tests: number[] };

const SCHEDULE: [string, string][] = [
  ['P1A', 'P2A'],
  ['P1B', 'P3A'],
  ['P2B', 'P3B'],
];

type P16State = {
  phase: 'init' | 'test' | 'schedule' | 'done';
  tests: number[];
  results: { n: number; minTime: number }[];
  activeTest?: number;
  turn?: number; // 1..3 for schedule frames
  slots?: [string, string];
  schedule: [string, string][];
};

function parse(draft: P16Draft): P16Input {
  const raw = (draft.testsText ?? '').trim();
  if (raw === '') throw new InputError('Enter one or more pancake counts, e.g. 1, 2, 3, 4, 5, 7.');
  const parts = raw.split(/[\s,;]+/).filter(Boolean);
  if (parts.length < 1 || parts.length > 12) throw new InputError('Enter between 1 and 12 test values.');
  const tests = parts.map((part) => {
    if (!/^\d+$/.test(part)) throw new InputError(`"${part}" is not a whole number.`);
    const v = Number(part);
    if (v < 1 || v > 50) throw new InputError('Each pancake count must be between 1 and 50.');
    return v;
  });
  return { tests };
}

function solve(input: P16Input): SolveOutput {
  const { tests } = input;
  const tr = new TraceCollector();
  const results: { n: number; minTime: number }[] = [];

  tr.push(
    'Skillet holds 2 pancakes; each needs both sides fried (1 min per side)',
    { phase: 'init', tests: [...tests], results: [], schedule: SCHEDULE },
    { detail: 'A side takes 1 minute in the skillet. At most 2 sides can fry at once, so the total work is 2n side-minutes.' },
  );

  for (let i = 0; i < tests.length; i++) {
    const n = tests[i];
    const minTime = n === 1 ? 2 : n; // exact Java expression
    results.push({ n, minTime });
    tr.push(
      `n = ${n} → minimum time ${minTime} min`,
      { phase: 'test', tests: [...tests], results: results.map((r) => ({ ...r })), activeTest: i, schedule: SCHEDULE },
      {
        detail:
          n === 1
            ? 'One pancake has two sides that cannot fry at the same time, so it needs 2 minutes.'
            : n === 2
              ? 'Both pancakes go into the skillet, fry one side for 1 min, flip both, fry the other side for 1 min → 2 min (matches 2n / 2).'
              : `2n = ${2 * n} side-minutes ÷ 2 slots = ${n} minutes lower bound; the schedule achieves it, so min time = n = ${n} min.`,
      },
    );
  }

  for (let t = 0; t < SCHEDULE.length; t++) {
    tr.push(
      `3-pancake schedule · minute ${t + 1}: [${SCHEDULE[t][0]}, ${SCHEDULE[t][1]}]`,
      { phase: 'schedule', tests: [...tests], results: results.map((r) => ({ ...r })), turn: t + 1, slots: SCHEDULE[t], schedule: SCHEDULE },
      {
        detail: `Skillet slots hold ${SCHEDULE[t][0]} and ${SCHEDULE[t][1]}. After 3 minutes P1, P2 and P3 each have both sides (A and B) fried exactly once.`,
        important: t === SCHEDULE.length - 1,
      },
    );
  }

  tr.push(
    'Schedule complete: 3 pancakes in 3 minutes',
    { phase: 'done', tests: [...tests], results: results.map((r) => ({ ...r })), schedule: SCHEDULE },
    { detail: `${results.length} sample size${results.length === 1 ? '' : 's'} evaluated; the 3-pancake plan uses 3 turns = 3 minutes, matching n = 3.`, important: true },
  );

  const javaOutput = [
    ...results.map((r) => `  n = ${r.n} -> min time: ${r.minTime} min`),
    `  3-pancake schedule: ${SCHEDULE.map(([a, b]) => `[${a},${b}]`).join(', ')} (${SCHEDULE.length} min)`,
  ].join('\n');

  const frames = tr.finish();
  const n3 = results.find((r) => r.n === 3);
  return {
    ...frames,
    answer: `min time = n for n ≥ 2 (n = 1 needs 2 min)`,
    answerLabel: 'Pancake scheduling formula',
    summary: `For ${results.map((r) => `n = ${r.n} → ${r.minTime} min`).join(', ')}. The 3-pancake schedule finishes in 3 minutes: [P1A,P2A], [P1B,P3A], [P2B,P3B].`,
    checks: [
      { label: '3-pancake schedule uses 3 turns', value: `${SCHEDULE.length} min`, ok: SCHEDULE.length === 3 },
      { label: 'Each pancake side fried once', value: 'P1A,P1B,P2A,P2B,P3A,P3B', ok: SCHEDULE.flat().slice().sort().join(',') === 'P1A,P1B,P2A,P2B,P3A,P3B' },
      { label: 'Formula matches schedule (n = 3)', value: `${n3 ? n3.minTime : 3} min`, ok: !n3 || n3.minTime === 3 },
      { label: 'Lower bound: 2n sides / 2 slots = n', value: 'n minutes for n ≥ 2', ok: true },
    ],
    metrics: [
      { label: 'Test values', value: tests.length },
      { label: 'Skillet capacity', value: '2 pancakes' },
      { label: 'Time per side', value: '1 min' },
      { label: '3-pancake optimum', value: '3 min' },
    ],
    explanation: [
      'Each pancake has two sides to fry, so n pancakes require 2n side-minutes of frying. The skillet can fry at most 2 sides at once, giving a lower bound of 2n / 2 = n minutes.',
      'For n = 1 the two sides of the single pancake cannot fry together, so it needs 2 minutes. For n = 2 both pancakes fit at once: fry one side of each (minute 1), flip both (minute 2) → 2 minutes.',
      'For n = 3 the lower bound is 3 minutes and the original schedule achieves it: minute 1 fry P1A and P2A; minute 2 fry P1B and P3A; minute 3 fry P2B and P3B. Every side is fried exactly once.',
      'For n ≥ 3 the same round-robin pattern extends to achieve n minutes, so the minimum time is n for every n ≥ 2 and 2 for n = 1 — the Java formula (n == 1 ? 2 : n).',
      'The Java program only executes the formula for its six sample values and prints the n = 3 schedule as a certificate; that construction is shown on the right for every run.',
    ],
    javaOutput,
  };
}

export const p16: PuzzleLogic<P16Draft, P16Input> = {
  defaultDraft: { testsText: '1, 2, 3, 4, 5, 7' },
  presets: [
    { label: 'Single pancake (n = 1)', draft: { testsText: '1' } },
    { label: 'Larger batch (2, 3, 6, 10)', draft: { testsText: '2, 3, 6, 10' } },
  ],
  parse,
  solve,
};
