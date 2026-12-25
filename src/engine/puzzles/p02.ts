// Puzzle 2 — Glove Selection
// Java: Assignment3Puzzles.solveGloveSelection()
// Translation notes:
//  - The Java loop walks int[] pairs = {5, 3, 2}, accumulating totalPairs,
//    totalGloves = 2*p and the minimum pair count. The two pigeonhole answers are
//    (totalPairs + 1) and (totalGloves - minPairs + 1).
//  - The array is exposed as configurable colour counts; the loop and both formulas
//    are unchanged. Default "5, 3, 2" reproduces the Java output exactly.
import { InputError, TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P2Draft = { countsText: string };
export type P2Input = { counts: number[] };

type P2State = {
  phase: 'init' | 'accumulate' | 'part-a' | 'part-b' | 'done';
  counts: number[];
  activeIndex: number;
  totalPairs: number;
  totalGloves: number;
  minPairs: number;
  answerA?: number;
  answerB?: number;
};

function parse(draft: P2Draft): P2Input {
  const raw = (draft.countsText ?? '').trim();
  if (raw === '') throw new InputError('Enter at least one glove colour count.');
  const parts = raw.split(/[\s,;]+/).filter(Boolean);
  if (parts.length < 1 || parts.length > 8) throw new InputError('Enter between 1 and 8 colour counts.');
  const counts = parts.map((part) => {
    if (!/^\d+$/.test(part)) throw new InputError(`"${part}" is not a whole number. Use counts like 5, 3, 2.`);
    const value = Number(part);
    if (value < 1 || value > 99) throw new InputError('Each colour count must be between 1 and 99 pairs.');
    return value;
  });
  return { counts };
}

function solve(input: P2Input): SolveOutput {
  const { counts } = input;
  const tr = new TraceCollector();

  let totalPairs = 0;
  let totalGloves = 0;
  let minPairs = counts[0]; // exactly as Java: minPairs = pairs[0]

  tr.push(
    'Initialize counters',
    { phase: 'init', counts: [...counts], activeIndex: -1, totalPairs: 0, totalGloves: 0, minPairs },
    { detail: `Counts: ${counts.join(', ')} pairs per colour. minPairs starts at pairs[0] = ${counts[0]}.` },
  );

  for (let i = 0; i < counts.length; i++) {
    const p = counts[i];
    totalPairs += p;
    totalGloves += 2 * p;
    if (p < minPairs) minPairs = p;
    tr.push(
      `Accumulate colour ${i + 1} (${p} pairs)`,
      { phase: 'accumulate', counts: [...counts], activeIndex: i, totalPairs, totalGloves, minPairs },
      {
        detail: `totalPairs = ${totalPairs}, totalGloves = 2 × ${totalPairs} = ${totalGloves}, minPairs = ${minPairs}.`,
      },
    );
  }

  const answerA = totalPairs + 1;
  tr.push(
    '(a) At least one matching pair',
    { phase: 'part-a', counts: [...counts], activeIndex: -1, totalPairs, totalGloves, minPairs, answerA },
    {
      detail: `Worst case with no pair: draw one hand from every colour → ${totalPairs} gloves. One more glove (${totalPairs} + 1 = ${answerA}) must complete a pair.`,
      important: counts.length <= 1,
    },
  );

  const answerB = totalGloves - minPairs + 1;
  tr.push(
    '(b) One matching pair of every colour',
    { phase: 'part-b', counts: [...counts], activeIndex: -1, totalPairs, totalGloves, minPairs, answerA, answerB },
    {
      detail: `Worst case while one colour has no pair: take all gloves of the other colours plus only one hand of the smallest colour, leaving ${minPairs} gloves behind. So ${totalGloves} − ${minPairs} + 1 = ${answerB}.`,
    },
  );

  tr.push(
    'Both pigeonhole bounds computed',
    { phase: 'done', counts: [...counts], activeIndex: -1, totalPairs, totalGloves, minPairs, answerA, answerB },
    { detail: `(a) ${answerA} gloves, (b) ${answerB} gloves.`, important: true },
  );

  const javaOutput = [
    `  (a) At least one matching pair: ${answerA} gloves`,
    `  (b) One matching pair of each color: ${answerB} gloves`,
  ].join('\n');

  const frames = tr.finish();
  return {
    ...frames,
    answer: `${answerA} gloves for one pair · ${answerB} for every colour`,
    answerLabel: 'Pigeonhole answers',
    summary: `With ${counts.join(' + ')} = ${totalPairs} pairs (${totalGloves} gloves) across ${counts.length} colour${counts.length === 1 ? '' : 's'}, (a) needs ${answerA} gloves and (b) needs ${answerB} gloves.`,
    checks: [
      { label: 'totalGloves = 2 × totalPairs', value: `${totalGloves} = 2 × ${totalPairs}`, ok: totalGloves === 2 * totalPairs },
      { label: 'Answer (a) exceeds the adversarial draw', value: `${answerA} > ${totalPairs}`, ok: answerA === totalPairs + 1 },
      { label: 'Answer (b) is within the total', value: `${answerB} ≤ ${totalGloves}`, ok: answerB <= totalGloves },
    ],
    metrics: [
      { label: 'Colours', value: counts.length },
      { label: 'Pairs (total)', value: totalPairs },
      { label: 'Gloves (total)', value: totalGloves },
      { label: 'Smallest colour', value: `${minPairs} pairs` },
    ],
    explanation: [
      'Pigeonhole principle: if there are more gloves than the largest possible draw that avoids the target, the target must appear.',
      `(a) An adversary can draw one hand (left or right) from every colour: ${totalPairs} gloves and still no matching pair. The next glove is ${totalPairs} + 1 = ${answerA}, which must match one of them.`,
      `(b) To avoid a pair in the smallest colour, the adversary can draw all ${totalGloves - 2 * minPairs} gloves of the other colours plus ${minPairs} gloves of a single hand from the smallest colour — leaving ${minPairs} gloves undrawn, i.e. ${totalGloves - minPairs} drawn. The next glove forces a pair in that colour, giving ${totalGloves} − ${minPairs} + 1 = ${answerB}.`,
      'Both answers follow the original Java formulas totalPairs + 1 and totalGloves - minPairs + 1 without modification.',
    ],
    javaOutput,
  };
}

export const p02: PuzzleLogic<P2Draft, P2Input> = {
  defaultDraft: { countsText: '5, 3, 2' },
  presets: [
    { label: 'Two colours, one pair each', draft: { countsText: '1, 1' } },
    { label: 'Four colours', draft: { countsText: '6, 4, 3, 2' } },
  ],
  parse,
  solve,
};
