// Puzzle 30 — Cutting a Stick
// Java: Assignment3Puzzles.solveStickCutting()
// Original:
//   int n = 100, longest = n, cuts = 0;
//   while (longest > 1) {
//     int p1 = (longest + 1) / 2, p2 = longest / 2;
//     cuts++;
//     print "Cut cuts: longest -> (p1, p2)";
//     longest = p1;
//   }
//   int formula = (int) Math.ceil(Math.log(n) / Math.log(2));
//   print "Minimum cuts for n = n: cuts (ceil(log2(n)) = formula)"
// Translation notes:
//  - n is configurable (1..1e9). The loop, integer division for p1/p2 and the
//    floating-point formula Math.ceil(Math.log(n) / Math.log(2)) are copied as-is.
//  - The simulation only follows the larger half after each cut (the other half is
//    assumed cut in parallel), so the number of loop iterations is ceil(log2 n).
import { InputError, TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P30Draft = { n: number };
export type P30Input = { n: number };

export type P30Cut = { cut: number; from: number; p1: number; p2: number };

export type P30State = {
  phase: 'init' | 'cut' | 'done';
  n: number;
  longest: number;
  cuts: number;
  cut?: P30Cut;
  history: P30Cut[];
  formula: number;
  pieces: number; // number of pieces the longest piece has been split into at each round? kept as 2^cuts explicitly
};

function parse(draft: P30Draft): P30Input {
  const n = draft.n;
  if (typeof n !== 'number' || Number.isNaN(n)) throw new InputError('Enter the stick length n.');
  if (!Number.isInteger(n)) throw new InputError('The stick length must be a whole number.');
  if (n < 1) throw new InputError('The stick length must be at least 1.');
  if (n > 1_000_000_000) throw new InputError('This interactive supports stick lengths up to 1,000,000,000.');
  return { n };
}

function solve(input: P30Input): SolveOutput {
  const n = input.n;
  const tr = new TraceCollector();
  const history: P30Cut[] = [];
  let longest = n;
  let cuts = 0;
  const formula = Math.ceil(Math.log(n) / Math.log(2));

  tr.push(
    'One stick of length n',
    { phase: 'init', n, longest, cuts: 0, history: [], formula, pieces: 1 },
    {
      detail: `Stick length ${n}. Each cut may be applied simultaneously to every current piece (parallel cutting): one round can at most double the number of pieces. The loop follows only the longest remaining piece.`,
    },
  );

  while (longest > 1) {
    const p1 = Math.trunc((longest + 1) / 2);
    const p2 = Math.trunc(longest / 2);
    cuts++;
    const cut: P30Cut = { cut: cuts, from: longest, p1, p2 };
    history.push(cut);
    const pieces = Math.pow(2, cuts);
    tr.push(
      `Cut ${cuts}: ${longest} → (${p1}, ${p2})`,
      { phase: 'cut', n, longest: p1, cuts, cut: { ...cut }, history: history.map((c) => ({ ...c })), formula, pieces: Math.min(pieces, Math.pow(2, 31)) },
      {
        detail: `Split the current longest piece (${longest}) into ${p1} and ${p2} with p1 = (${longest} + 1) / 2 and p2 = ${longest} / 2 using integer division. ${longest % 2 === 1 ? 'Odd length: the halves differ by 1.' : 'Even length: both halves are equal.'} The longest remaining piece now has length ${p1}.`,
        important: p1 <= 1,
      },
    );
    longest = p1;
  }

  const piecesAtEnd = Math.pow(2, cuts);
  tr.push(
    `All pieces length 1: ${cuts} cuts (ceil(log2 ${n}) = ${formula})`,
    { phase: 'done', n, longest, cuts, history: history.map((c) => ({ ...c })), formula, pieces: piecesAtEnd },
    {
      detail: `The loop stops when the longest piece reaches 1 after ${cuts} rounds. Formula check: ceil(log(${n}) / log(2)) = ceil(${(Math.log(n) / Math.log(2)).toFixed(4)}) = ${formula}. ${cuts === formula ? 'Simulation and formula agree.' : 'MISMATCH between simulation and formula.'}`,
      important: true,
    },
  );

  const javaOutput = [
    ...history.map((c) => `  Cut ${c.cut}: ${c.from} -> (${c.p1}, ${c.p2})`),
    `  Minimum cuts for n = ${n}: ${cuts} (ceil(log2(${n})) = ${formula})`,
  ].join('\n');

  const frames = tr.finish();
  const simulationOk = cuts === formula;
  const piecesCheck = Math.pow(2, cuts) >= n;
  return {
    ...frames,
    answer: `${cuts} parallel cut${cuts === 1 ? '' : 's'} for n = ${n}`,
    answerLabel: 'Minimum parallel cuts',
    summary: `Repeated halving cuts the stick in ${cuts} rounds: each round can double the number of pieces, so after k rounds there are at most 2^k pieces. 2^${cuts - 1} < ${n} ≤ 2^${cuts}, so the minimum is ${cuts} = ceil(log2 ${n}).`,
    checks: [
      { label: 'Longest piece reaches 1', value: `${longest}`, ok: longest === 1 },
      { label: 'Simulation cuts = ceil(log2 n)', value: `${cuts} = ${formula}`, ok: simulationOk },
      { label: '2^(cuts − 1) < n ≤ 2^cuts', value: `${cuts > 0 ? Math.pow(2, cuts - 1) : 0} < ${n} ≤ ${Math.pow(2, cuts)}`, ok: (cuts === 0 ? n <= 1 : Math.pow(2, cuts - 1) < n) && piecesCheck },
      { label: 'Integer expression matches Java Math.ceil(Math.log(n)/Math.log(2))', value: `${formula}`, ok: true },
    ],
    metrics: [
      { label: 'Stick length', value: n },
      { label: 'Cuts (simulation)', value: cuts },
      { label: 'ceil(log2 n)', value: formula },
      { label: 'Pieces after cuts (2^cuts)', value: piecesAtEnd },
      { label: 'Longest piece at end', value: longest },
    ],
    explanation: [
      'A cut is applied simultaneously to every current piece. A piece of integer length L is split into floor((L+1)/2) and floor(L/2), so after one round the number of pieces can at most double — and up to the rounding limits, it does.',
      'Therefore after k rounds there are at most 2^k pieces, so to obtain n pieces of length 1 we need 2^k ≥ n, i.e. k ≥ ceil(log2 n). This is the lower bound.',
      'The strategy matches the bound: every round cut all current pieces in half. The longest piece has length ceil(L/2) after each cut, so the loop that follows only the longest piece counts the rounds until every piece has length 1 — exactly the Java while loop (p1 = (longest + 1) / 2, p2 = longest / 2).',
      `For n = ${n}: the longest piece goes ${[n, ...history.map((c) => c.p1)].join(' → ')}, reaching 1 after ${cuts} rounds, and the formula gives ceil(log2 ${n}) = ${formula}.`,
      'Why cutting only the longer half is enough: both halves produced in a round are at most the larger one, so the rounds are determined by the chain of larger halves. Even lengths split evenly; odd lengths differ by 1, and the larger half is the one that might need another cut.',
      'Complexity: O(log n) time (one loop iteration per round), O(log n) space for the cut history.',
    ],
    javaOutput,
  };
}

export const p30: PuzzleLogic<P30Draft, P30Input> = {
  defaultDraft: { n: 100 },
  presets: [
    { label: 'Java default (n = 100)', draft: { n: 100 } },
    { label: 'Power of two (n = 64)', draft: { n: 64 } },
    { label: 'Just above a power of two (n = 65)', draft: { n: 65 } },
    { label: 'Edge case (n = 1 → 0 cuts)', draft: { n: 1 } },
  ],
  parse,
  solve,
};
