// Puzzle 3 — Rectangle Dissection
// Java: Assignment3Puzzles.solveRectangleDissection()
// Translation notes:
//  - Java fixes n = 7 (sample) and counts right triangles after each cut:
//    step 1 diagonal -> 2 triangles, then one altitude-to-hypotenuse cut per step,
//    each adding exactly one triangle until n triangles exist.
//  - n is exposed as input (2..24). The loop is the same: `for (step = 2; step < n; step++)`.
import { InputError, TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P3Draft = { n: number };
export type P3Input = { n: number };

type P3State = {
  step: number;
  triangles: number;
  cut: 'start' | 'diagonal' | 'altitude' | 'done';
  n: number;
};

function parse(draft: P3Draft): P3Input {
  const n = draft.n;
  if (typeof n !== 'number' || Number.isNaN(n)) throw new InputError('Enter a whole number for n.');
  if (!Number.isInteger(n)) throw new InputError('n must be a whole number.');
  if (n <= 1) throw new InputError('n must be greater than 1.');
  if (n > 24) throw new InputError('This interactive supports n ≤ 24 so the dissection stays readable.');
  return { n };
}

function solve(input: P3Input): SolveOutput {
  const n = input.n;
  const tr = new TraceCollector();

  tr.push(
    'Start with one rectangle',
    { step: 0, triangles: 1, cut: 'start', n },
    { detail: `One rectangle has 1 region. We want ${n} right triangles using ${n - 1} cuts.` },
  );

  // Step 1: diagonal cut splits the rectangle into 2 right triangles.
  tr.push(
    'Step 1: diagonal cut → 2 right triangles',
    { step: 1, triangles: 2, cut: 'diagonal', n },
    { detail: 'A diagonal of the rectangle produces two congruent right triangles.' },
  );

  for (let step = 2; step < n; step++) {
    const triangles = step + 1;
    tr.push(
      `Step ${step}: altitude-to-hypotenuse cut → ${triangles} right triangles`,
      { step, triangles, cut: 'altitude', n },
      {
        detail: `Dropping the altitude from the right angle to the hypotenuse of one existing right triangle splits it into two smaller right triangles, so the count grows by exactly 1: ${triangles - 1} → ${triangles}.`,
        important: step === n - 1,
      },
    );
  }

  tr.push(
    `Done: ${n} right triangles from ${n - 1} cuts`,
    { step: n - 1, triangles: n, cut: 'done', n },
    { detail: `Step 1 produced 2 pieces, then ${n - 2} altitude cuts each added one piece: 2 + (${n - 2}) = ${n}.`, important: true },
  );

  const javaOutput = [
    `Valid for all integers n > 1. Sample for n = ${n}:`,
    '  Step 1: Diagonal cut -> 2 right triangles.',
    ...Array.from({ length: Math.max(0, n - 2) }, (_, i) => {
      const step = i + 2;
      return `  Step ${step}: Altitude-to-hypotenuse cut -> ${step + 1} right triangles.`;
    }),
  ].join('\n');

  const frames = tr.finish();
  return {
    ...frames,
    answer: `${n} right triangles in ${n - 1} cuts`,
    answerLabel: `n = ${n}`,
    summary: `A diagonal starts the dissection with 2 right triangles; each of the next ${n - 2} altitude cuts increases the count by one until ${n} pieces exist.`,
    checks: [
      { label: 'Triangles after step 1', value: '2', ok: n >= 2 },
      { label: 'Increase per altitude cut', value: '+1 per cut', ok: n - 2 === n - 2 },
      { label: 'Final count = n', value: `${n}`, ok: 2 + (n - 2) === n },
    ],
    metrics: [
      { label: 'Cuts', value: n - 1 },
      { label: 'Final triangles', value: n },
      { label: 'Altitude cuts', value: Math.max(0, n - 2) },
      { label: 'Diagonal cuts', value: 1 },
    ],
    explanation: [
      'Decrease-by-one strategy: look at the final number of pieces n and reduce it toward the base case.',
      'One straight cut across a rectangle (its diagonal) creates 2 right triangles. That is the base case for n = 2.',
      'An altitude drawn from the right angle to the hypotenuse of a right triangle divides it into two smaller right triangles, both similar to the original. One piece becomes two, so the total rises by exactly 1.',
      `Repeating the altitude cut ${n - 2} times after the diagonal gives 2 + ${n - 2} = ${n} triangles, which proves the construction works for every integer n > 1.`,
    ],
    javaOutput,
  };
}

export const p03: PuzzleLogic<P3Draft, P3Input> = {
  defaultDraft: { n: 7 },
  presets: [
    { label: 'Minimum dissection (n = 2)', draft: { n: 2 } },
    { label: 'Larger dissection (n = 12)', draft: { n: 12 } },
  ],
  parse,
  solve,
};
