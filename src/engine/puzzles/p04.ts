// Puzzle 4 — Ferrying Soldiers
// Java: Assignment3Puzzles.solveSoldierFerrying()
// Translation notes:
//  - Same loop: while (soldiersLeft > 0) { trips += 4; soldiersLeft--; soldiersCrossed++;
//    print cycle if crossed <= 2 or crossed == 25 }.
//  - Java hardcodes 25 soldiers and only prints cycles 1, 2 and 25. The simulation is
//    preserved; the trace shows every cycle, and the Java stdout keeps the exact filter.
//  - Limitation kept from the source: the last cycle is still charged 4 trips (the loop
//    adds 4 before decrementing), so the reported total is always 4n.
import { InputError, TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P4Draft = { n: number };
export type P4Input = { n: number };

type P4State = {
  cycle: number;
  soldiersCrossed: number;
  soldiersLeft: number;
  trips: number;
  phase: 'init' | 'cycle' | 'done';
  printed?: boolean;
  n: number;
};

function parse(draft: P4Draft): P4Input {
  const n = draft.n;
  if (typeof n !== 'number' || Number.isNaN(n)) throw new InputError('Enter the number of soldiers.');
  if (!Number.isInteger(n)) throw new InputError('The number of soldiers must be a whole number.');
  if (n < 1) throw new InputError('There must be at least 1 soldier.');
  if (n > 400) throw new InputError('This interactive supports at most 400 soldiers.');
  return { n };
}

function solve(input: P4Input): SolveOutput {
  const n = input.n;
  const tr = new TraceCollector();
  let soldiersLeft = n;
  let soldiersCrossed = 0;
  let trips = 0;
  const printed: number[] = [];

  tr.push(
    'All soldiers on the starting bank',
    { cycle: 0, soldiersCrossed: 0, soldiersLeft: n, trips: 0, phase: 'init', n },
    { detail: `${n} soldiers waiting; the boat and its two boatmen are on the starting bank.` },
  );

  while (soldiersLeft > 0) {
    trips += 4;
    soldiersLeft--;
    soldiersCrossed++;
    const show = soldiersCrossed <= 2 || soldiersCrossed === n;
    if (show) printed.push(soldiersCrossed);
    tr.push(
      `Cycle ${soldiersCrossed}: ${soldiersCrossed} across, ${soldiersLeft} left`,
      { cycle: soldiersCrossed, soldiersCrossed, soldiersLeft, trips, phase: 'cycle', printed: show, n },
      {
        detail: `Four more shore-to-shore trips (2 boatmen over, 1 boatman back, 1 soldier over, 1 boatman back). Net result: +1 soldier across, boat back on the start bank. trips = ${trips}.`,
        important: soldiersCrossed === n,
      },
    );
  }

  tr.push(
    'All soldiers across',
    { cycle: n, soldiersCrossed: n, soldiersLeft: 0, trips, phase: 'done', n },
    { detail: `${n} cycles × 4 trips = ${trips} shore-to-shore crossings.`, important: true },
  );

  const javaOutput = [
    ...printed.map(
      (crossed) => `  Cycle ${crossed}: ${crossed} crossed, ${n - crossed} left (trips: ${crossed * 4})`,
    ),
    `Total shore-to-shore crossings (4n): ${trips}`,
  ].join('\n');

  const frames = tr.finish();
  return {
    ...frames,
    answer: `${trips} shore-to-shore trips`,
    answerLabel: `4n with n = ${n}`,
    summary: `Each simulated cycle transfers one soldier and costs 4 trips, so ${n} soldiers need ${n} × 4 = ${trips} crossings.`,
    checks: [
      { label: 'Soldiers accounted for', value: `${soldiersCrossed} / ${n}`, ok: soldiersCrossed === n },
      { label: 'trips = 4n', value: `${trips} = 4 × ${n}`, ok: trips === 4 * n },
      { label: 'Cycles executed', value: `${n}`, ok: true },
    ],
    metrics: [
      { label: 'Soldiers', value: n },
      { label: 'Trips', value: trips },
      { label: 'Trips per soldier', value: 4 },
      { label: 'Cycles simulated', value: n },
    ],
    explanation: [
      'Decrease-by-one simulation: each pass of the loop permanently ferries exactly one soldier and restores the boat to its starting bank.',
      'One cycle uses 4 shore-to-shore trips: both boatmen cross, one boatman returns, one soldier crosses alone, and the other boatman returns with the boat.',
      'The loop invariant is soldiersCrossed + soldiersLeft = n, and trips = 4 × soldiersCrossed. When soldiersLeft reaches 0, trips = 4n.',
      `Source note: the Java loop adds 4 trips before it decrements soldiersLeft, so every cycle — including the last — is counted as 4 trips. The reported total is therefore ${trips}. This behaviour is preserved exactly; the trace shows every simulated cycle while the Java output only prints cycles 1, 2 and ${n}.`,
    ],
    javaOutput,
  };
}

export const p04: PuzzleLogic<P4Draft, P4Input> = {
  defaultDraft: { n: 25 },
  presets: [
    { label: 'Single soldier (n = 1)', draft: { n: 1 } },
    { label: 'Small squad (n = 8)', draft: { n: 8 } },
  ],
  parse,
  solve,
};
