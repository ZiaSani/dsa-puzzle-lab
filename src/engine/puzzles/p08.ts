// Puzzle 8 — Jigsaw Puzzle Assembly
// Java: Assignment3Puzzles.solveJigsawAssembly()
// Translation notes:
//  - Same loop: while (piecesRemaining > 1) { piecesRemaining--; numberOfMoves++; }.
//    The answer n - 1 is produced by simulation, never hardcoded.
//  - Java prints the literal "Initial: 500"; that is generalised to the input n.
import { InputError, TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P8Draft = { n: number };
export type P8Input = { n: number };

type P8State = {
  n: number;
  piecesRemaining: number;
  numberOfMoves: number;
  phase: 'init' | 'merge' | 'done';
};

function parse(draft: P8Draft): P8Input {
  const n = draft.n;
  if (typeof n !== 'number' || Number.isNaN(n)) throw new InputError('Enter the initial number of jigsaw sections.');
  if (!Number.isInteger(n)) throw new InputError('The number of sections must be a whole number.');
  if (n < 2) throw new InputError('A jigsaw needs at least 2 sections to assemble (use n ≥ 2).');
  if (n > 2000) throw new InputError('This interactive supports up to 2000 sections.');
  return { n };
}

function solve(input: P8Input): SolveOutput {
  const n = input.n;
  const tr = new TraceCollector();
  let piecesRemaining = n;
  let numberOfMoves = 0;

  tr.push(
    'All sections separate',
    { n, piecesRemaining, numberOfMoves, phase: 'init' },
    { detail: `${n} separate sections on the table. Every join merges two sections into one.` },
  );

  while (piecesRemaining > 1) {
    piecesRemaining--;
    numberOfMoves++;
    tr.push(
      `Join ${numberOfMoves}: ${piecesRemaining + 1} → ${piecesRemaining} sections`,
      { n, piecesRemaining, numberOfMoves, phase: 'merge' },
      {
        detail: `One join removes exactly one section boundary: ${piecesRemaining + 1} − 1 = ${piecesRemaining} sections remain.`,
        important: piecesRemaining === 1,
      },
    );
  }

  tr.push(
    'One assembled picture',
    { n, piecesRemaining, numberOfMoves, phase: 'done' },
    { detail: `Final state: ${piecesRemaining} section after ${numberOfMoves} joins. Lower bound (n − 1) = achieved moves (${numberOfMoves}).`, important: true },
  );

  const javaOutput = `  Initial: ${n} sections | Final: ${piecesRemaining} | Minimum moves: ${numberOfMoves}`;

  const frames = tr.finish();
  return {
    ...frames,
    answer: `${numberOfMoves} joins`,
    answerLabel: 'Minimum moves',
    summary: `Each join can lower the section count by at most one, so going from ${n} sections to 1 needs at least ${n - 1} joins — and merging two sections at a time always achieves exactly ${numberOfMoves}.`,
    checks: [
      { label: 'Sections reduced to 1', value: `${piecesRemaining}`, ok: piecesRemaining === 1 },
      { label: 'Moves executed = n − 1', value: `${numberOfMoves} = ${n} − 1`, ok: numberOfMoves === n - 1 },
      { label: 'Invariant: sections + moves = n', value: `${piecesRemaining} + ${numberOfMoves} = ${n}`, ok: piecesRemaining + numberOfMoves === n },
    ],
    metrics: [
      { label: 'Initial sections', value: n },
      { label: 'Joins (moves)', value: numberOfMoves },
      { label: 'Final sections', value: piecesRemaining },
      { label: 'Reduction per join', value: 1 },
    ],
    explanation: [
      'Decrease-by-one (invariant) reasoning: think about how the number of separate sections changes when two pieces are joined.',
      'A single join can reduce the number of sections by at most 1. Starting from n sections and ending with 1 therefore requires at least n − 1 joins.',
      'The bound is achievable: repeatedly join any two current sections. Every join reduces the count by exactly 1, so after n − 1 joins only one section remains.',
      `The Java loop literally simulates this: piecesRemaining starts at ${n}, is decremented ${numberOfMoves} times, and accumulates numberOfMoves. That is why the minimum is ${n} − 1 = ${numberOfMoves}.`,
      'The trace is sampled for very large n; every recorded frame is a real snapshot of the loop state.',
    ],
    javaOutput,
  };
}

export const p08: PuzzleLogic<P8Draft, P8Input> = {
  defaultDraft: { n: 500 },
  presets: [
    { label: 'Tiny jigsaw (n = 4)', draft: { n: 4 } },
    { label: 'Classroom puzzle (n = 24)', draft: { n: 24 } },
  ],
  parse,
  solve,
};
