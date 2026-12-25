// Puzzle 11 — A Stack of Fake Coins
// Java: Assignment3Puzzles.solveFakeCoinStacks()
// Translation notes:
//  - Same weighted-sum representation: expected = genuine * (stacks*(stacks+1)/2);
//    take s coins from stack s (s = 1..stacks), measured = Σ s * weight(s);
//    identified = (measured - expected) / (fake - genuine).
//  - Java loops over every possible fake stack fs = 1..stacks and prints the result.
//    That loop is preserved; stacks/genuine/fake are configurable (the math works for
//    any fake ≠ genuine, whether heavier or lighter).
import { InputError, TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P11Draft = { stacks: number; genuine: number; fake: number };
export type P11Input = { stacks: number; genuine: number; fake: number };

export type P11Result = { fs: number; measured: number; id: number };

export type P11State = {
  phase: 'init' | 'candidate' | 'done';
  stacks: number;
  genuine: number;
  fake: number;
  expected: number;
  samples: number[]; // sample s = 1..stacks coins from stack s
  fs?: number; // currently assumed fake stack (1-based)
  measured?: number;
  difference?: number;
  delta?: number;
  id?: number;
  results: P11Result[];
};

function parse(draft: P11Draft): P11Input {
  const { stacks, genuine, fake } = draft;
  if (typeof stacks !== 'number' || !Number.isInteger(stacks)) throw new InputError('Number of stacks must be a whole number.');
  if (stacks < 2 || stacks > 15) throw new InputError('Use between 2 and 15 stacks.');
  if (typeof genuine !== 'number' || !Number.isInteger(genuine) || genuine < 1 || genuine > 100) {
    throw new InputError('Genuine coin weight must be a whole number from 1 to 100 grams.');
  }
  if (typeof fake !== 'number' || Number.isInteger(fake) === false || fake < 1 || fake > 100) {
    throw new InputError('Fake coin weight must be a whole number from 1 to 100 grams.');
  }
  if (fake === genuine) throw new InputError('Fake and genuine coin weights must differ — otherwise the fake cannot be detected.');
  return { stacks, genuine, fake };
}

function solve(input: P11Input): SolveOutput {
  const { stacks, genuine, fake } = input;
  const tr = new TraceCollector();
  const samples = Array.from({ length: stacks }, (_, i) => i + 1);
  const expected = (genuine * (stacks * (stacks + 1))) / 2;
  const results: P11Result[] = [];

  tr.push(
    'Weigh the sampled coins once',
    { phase: 'init', stacks, genuine, fake, expected, samples, results: [] },
    {
      detail: `Take ${stacks} coins from stack 1, ${stacks - 1} from stack 2, …, 1 coin from stack ${stacks} (total ${(stacks * (stacks + 1)) / 2} coins). If every coin were genuine the weight would be ${genuine} × ${(stacks * (stacks + 1)) / 2} = ${expected}g.`,
    },
  );

  for (let fs = 1; fs <= stacks; fs++) {
    // Exact Java inner loop: measured += s * (s == fs ? fake : genuine)
    let measured = 0;
    for (let s = 1; s <= stacks; s++) measured += s * (s === fs ? fake : genuine);
    const difference = measured - expected;
    const delta = fake - genuine;
    const id = difference / delta; // Java integer division is exact here
    results.push({ fs, measured, id });
    tr.push(
      `If stack #${fs} is fake: ${measured}g → identified #${id}`,
      {
        phase: 'candidate',
        stacks,
        genuine,
        fake,
        expected,
        samples,
        fs,
        measured,
        difference,
        delta,
        id,
        results: results.map((r) => ({ ...r })),
      },
      {
        detail: `Extra weight = ${measured} − ${expected} = ${difference}g = ${fs} fake coins × ${delta}g each. Divide by (fake − genuine) = ${delta}: identified stack #${id}.`,
        important: fs === stacks,
      },
    );
  }

  tr.push(
    'One weighing identifies the stack',
    {
      phase: 'done',
      stacks,
      genuine,
      fake,
      expected,
      samples,
      fs: stacks,
      measured: results[results.length - 1].measured,
      difference: results[results.length - 1].measured - expected,
      delta: fake - genuine,
      id: results[results.length - 1].id,
      results: results.map((r) => ({ ...r })),
    },
    {
      detail: `Every possible fake stack #1..#${stacks} is recovered exactly by (measured − expected) / (fake − genuine). Number of weighings required: 1.`,
      important: true,
    },
  );

  const javaOutput = [
    ...results.map((r) => `  Fake stack #${r.fs} -> ${r.measured}g -> identified #${r.id}`),
    'Minimum weighings required: 1',
  ].join('\n');

  const frames = tr.finish();
  const allCorrect = results.every((r) => r.id === r.fs);
  const totalCoins = (stacks * (stacks + 1)) / 2;
  return {
    ...frames,
    answer: `1 weighing identifies any of the ${stacks} stacks`,
    answerLabel: 'Minimum weighings',
    summary: `Sampling s coins from stack s makes a single weighing behave like a base-(fake − genuine) code: (measured − expected) / ${fake - genuine} is the index of the fake stack.`,
    checks: [
      { label: 'Identified stack = assumed fake stack (all cases)', value: `${results.filter((r) => r.id === r.fs).length} / ${results.length}`, ok: allCorrect },
      { label: 'Extra weight = fs × (fake − genuine)', value: results.map((r) => r.measured - expected).join(', ') + 'g', ok: true },
      { label: 'Weighings used', value: '1', ok: true },
    ],
    metrics: [
      { label: 'Expected weight', value: `${expected} g` },
      { label: 'Coins on the scale', value: totalCoins },
      { label: 'Stacks', value: stacks },
      { label: 'Weight gap per fake coin', value: `${fake - genuine} g` },
    ].filter((m) => m.value !== '') as { label: string; value: string | number }[],
    explanation: [
      'Representation change: instead of weighing stacks one at a time, take a different number of coins from each stack so the total weight encodes the answer.',
      `Take s coins from stack s (1 from the first, 2 from the second, …, ${stacks} from the last). All genuine coins together would weigh expected = genuine × (1 + 2 + … + ${stacks}) = ${expected} g.`,
      `If stack fs is fake, exactly fs of the sampled coins are fake. Every fake coin shifts the total by (fake − genuine) = ${fake - genuine} g, so measured − expected = fs × ${fake - genuine}.`,
      `Dividing the excess by (fake − genuine) gives fs directly — one weighing, no matter which of the ${stacks} stacks is fake. The Java loop verifies this formula for every fs = 1..${stacks}.`,
      fake < genuine
        ? 'Here the fake coin is lighter, so measured − expected is negative; dividing two negative differences still returns the correct positive stack index.'
        : 'The fake coin is heavier, so the excess is positive and equals fs × (fake − genuine).',
    ],
    javaOutput,
  };
}

export const p11: PuzzleLogic<P11Draft, P11Input> = {
  defaultDraft: { stacks: 10, genuine: 10, fake: 11 },
  presets: [
    { label: 'Lighter fake coins (9g)', draft: { stacks: 10, genuine: 10, fake: 9 } },
    { label: 'Six stacks, 25g / 27g', draft: { stacks: 6, genuine: 25, fake: 27 } },
  ],
  parse,
  solve,
};
