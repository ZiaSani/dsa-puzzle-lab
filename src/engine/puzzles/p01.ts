// Puzzle 1 — A Wolf, a Goat, and a Cabbage
// Java: Assignment3Puzzles.solveWolfGoatCabbage() + isSafeRiverState() + formatRiverState()
// Translation notes:
//  - Bitmask layout is identical: M=8, W=4, G=2, C=1, 0=left bank, 1=right bank.
//  - BFS order, passenger order {0,4,2,1} and the safety guard are unchanged.
//  - The original is hardcoded to these four entities; no input generalisation is attempted.
import { TraceCollector } from '../trace';
import type { PuzzleLogic, SolveOutput } from '../types';

export type P1Draft = Record<string, never>;
export type P1Input = Record<string, never>;

type Attempt = {
  passenger: number;
  label: string;
  next: number;
  outcome: 'enqueued' | 'unsafe' | 'already-visited' | 'not-with-farmer';
  nextSafe: boolean;
};

type P1State = {
  phase: 'init' | 'poll' | 'try' | 'goal' | 'reconstruct';
  current: number;
  queue: number[];
  visited: number[];
  parent: Record<number, number>;
  attempt?: Attempt;
  path?: number[];
  pathIndex?: number;
  dequeued?: number;
  edgeChecks?: number;
};

const PASSENGERS = [0, 4, 2, 1]; // none, cabbage, goat, wolf — original order
const PASSENGER_SHORT: Record<number, string> = { 0: 'alone', 1: 'C', 2: 'G', 4: 'W' };
const PASSENGER_NAME: Record<number, string> = {
  0: 'returns alone',
  1: 'takes the cabbage',
  2: 'takes the goat',
  4: 'takes the wolf',
};

function isSafeRiverState(s: number): boolean {
  const m = (s >> 3) & 1;
  const w = (s >> 2) & 1;
  const g = (s >> 1) & 1;
  const c = s & 1;
  return !(w === g && m !== w) && !(g === c && m !== g);
}

function formatRiverState(s: number): string {
  const labels = ['M', 'W', 'G', 'C'];
  let left = '';
  let right = '';
  for (let i = 0; i < 4; i++) {
    if (((s >> (3 - i)) & 1) === 0) left += labels[i];
    else right += labels[i];
  }
  return (left.length === 0 ? '-' : left) + ' | ' + (right.length === 0 ? '-' : right);
}

function bits(s: number): string {
  return (s & 15).toString(2).padStart(4, '0');
}

function cloneState(st: P1State): P1State {
  return {
    ...st,
    queue: [...st.queue],
    visited: [...st.visited],
    parent: { ...st.parent },
    attempt: st.attempt ? { ...st.attempt } : undefined,
    path: st.path ? [...st.path] : undefined,
  };
}

function solve(): SolveOutput {
  const startState = 0;
  const goalState = 15;
  const parentState: number[] = new Array(16).fill(-1);
  const alreadyVisited: boolean[] = new Array(16).fill(false);
  const queue: number[] = [];

  queue.push(startState);
  alreadyVisited[startState] = true;

  const tr = new TraceCollector();
  let base: P1State = {
    phase: 'init',
    current: startState,
    queue: [...queue],
    visited: [startState],
    parent: {},
    dequeued: 0,
    edgeChecks: 0,
  };
  tr.push('Initialize BFS', cloneState(base), {
    detail: `Start state ${startState} (${formatRiverState(0)}) enters the queue. Goal: state ${goalState} (${formatRiverState(15)}).`,
  });

  let reachedGoal = false;
  while (queue.length > 0) {
    const currentState = queue.shift() as number;
    base.dequeued = (base.dequeued ?? 0) + 1;
    base.current = currentState;
    base.phase = 'poll';
    base.attempt = undefined;
    if (currentState === goalState) {
      reachedGoal = true;
      tr.push(`Dequeue ${bits(currentState)} — goal reached`, cloneState(base), {
        detail: `Everyone is on the right bank (${formatRiverState(goalState)}). BFS guarantees the first time the goal is dequeued is a shortest crossing sequence.`,
        important: true,
      });
      break;
    }
    tr.push(`Dequeue state ${bits(currentState)}`, cloneState(base), {
      detail: `Boat is on the ${((currentState >> 3) & 1) === 0 ? 'left' : 'right'} bank with the farmer. ${formatRiverState(currentState)}. Queue: [${queue.map(bits).join(', ')}].`,
    });

    const farmerSide = (currentState >> 3) & 1;
    for (const p of PASSENGERS) {
      base.edgeChecks = (base.edgeChecks ?? 0) + 1;
      if (p !== 0 && (((currentState & p) !== 0 ? 1 : 0) !== farmerSide)) {
        const next = currentState ^ 8 ^ p;
        base.phase = 'try';
        base.attempt = {
          passenger: p,
          label: PASSENGER_SHORT[p],
          next,
          outcome: 'not-with-farmer',
          nextSafe: isSafeRiverState(next),
        };
        tr.push(`${PASSENGER_NAME[p]} — not possible`, cloneState(base), {
          detail: `${PASSENGER_SHORT[p]} is not on the farmer's bank, so that trip cannot be made from state ${bits(currentState)}.`,
        });
        continue;
      }
      const next = currentState ^ 8 ^ p;
      const safe = isSafeRiverState(next);
      const seen = alreadyVisited[next];
      base.attempt = {
        passenger: p,
        label: PASSENGER_SHORT[p],
        next,
        outcome: safe && !seen ? 'enqueued' : !safe ? 'unsafe' : 'already-visited',
        nextSafe: safe,
      };
      if (safe && !seen) {
        alreadyVisited[next] = true;
        parentState[next] = currentState;
        base.parent[next] = currentState;
        base.visited.push(next);
        queue.push(next);
        base.queue = [...queue];
        base.phase = 'try';
        tr.push(`Farmer ${PASSENGER_NAME[p]} → state ${bits(next)}`, cloneState(base), {
          detail: `State ${bits(next)} is safe (${formatRiverState(next)}) and new, so it is marked visited and appended to the queue.`,
        });
      } else if (!safe) {
        base.phase = 'try';
        tr.push(`Farmer ${PASSENGER_NAME[p]} → ${bits(next)} rejected (unsafe)`, cloneState(base), {
          detail: `In state ${bits(next)} (${formatRiverState(next)}) the goat would be left with the wolf or the cabbage. Rejected by isSafeRiverState().`,
        });
      } else {
        base.phase = 'try';
        tr.push(`Farmer ${PASSENGER_NAME[p]} → ${bits(next)} skipped (already visited)`, cloneState(base), {
          detail: `State ${bits(next)} has been discovered before, so BFS does not enqueue it again.`,
        });
      }
      base.attempt = { ...base.attempt, outcome: base.attempt.outcome };
    }
  }

  // Reconstruct the path exactly like the Java parent loop.
  const solutionPath: number[] = [];
  for (let s = goalState; s !== -1; s = parentState[s]) solutionPath.push(s);
  solutionPath.reverse();

  const crossings = solutionPath.length - 1;
  for (let i = 0; i < solutionPath.length; i++) {
    const isLast = i === solutionPath.length - 1;
    const st: P1State = {
      phase: isLast ? 'reconstruct' : 'reconstruct',
      current: solutionPath[i],
      queue: [],
      visited: [...base.visited],
      parent: { ...base.parent },
      path: [...solutionPath],
      pathIndex: i,
      dequeued: base.dequeued,
      edgeChecks: base.edgeChecks,
    };
    tr.push(
      isLast ? 'Goal reached — optimal crossing sequence' : `Reconstruct path: crossing ${i} → ${i + 1}`,
      st,
      {
        detail: `State ${i}: ${formatRiverState(solutionPath[i])} (${bits(solutionPath[i])}).`,
        important: isLast,
      },
    );
  }

  const javaOutput = [
    `Minimum crossings required: ${crossings}`,
    ...solutionPath.map((s, i) => `  State ${i}: ${formatRiverState(s)}`),
  ].join('\n');

  const crossingsText = solutionPath
    .slice(1)
    .map((s, i) => {
      const prev = solutionPath[i];
      const toggle = prev ^ s;
      const side = ((s >> 3) & 1) === 1 ? 'right' : 'left';
      const p = [1, 2, 4].find((bit) => (toggle & bit) !== 0);
      return `Crossing ${i + 1}: farmer ${p ? PASSENGER_NAME[p].replace('takes', 'takes') : 'returns alone'} to the ${side} bank (${formatRiverState(s)}).`;
    });

  const frames = tr.finish();
  return {
    ...frames,
    answer: `${crossings} crossings`,
    answerLabel: 'Minimum solution',
    summary: `BFS finds the shortest safe sequence: ${solutionPath.map(formatRiverState).join('  →  ')}.`,
    checks: [
      { label: 'Goal state reached', value: formatRiverState(goalState), ok: reachedGoal },
      { label: 'Every intermediate state safe', value: `${solutionPath.length} / ${solutionPath.length}`, ok: solutionPath.every(isSafeRiverState) },
      { label: 'Queue explored (BFS optimality)', value: `${base.dequeued} states dequeued`, ok: true },
    ],
    metrics: [
      { label: 'Minimum crossings', value: crossings },
      { label: 'States on path', value: solutionPath.length },
      { label: 'States visited', value: base.visited.length, hint: 'out of 16 bitmask states' },
      { label: 'Transitions checked', value: base.edgeChecks ?? 0 },
    ],
    explanation: [
      'A configuration is encoded as a 4-bit mask: bit 3 = farmer, bit 2 = wolf, bit 1 = goat, bit 0 = cabbage. 0 means the left bank, 1 the right bank.',
      'From each dequeued state the farmer tries the four possible boat loads in the order {none, cabbage, goat, wolf}. Only moves where the passenger is on the farmer\'s bank are considered.',
      'isSafeRiverState() rejects any state where the wolf and goat, or the goat and cabbage, are left together without the farmer.',
      'BFS explores states by increasing number of crossings, so the first time state 1111 is dequeued its parent chain is a shortest solution.',
      ...crossingsText,
    ],
    javaOutput,
  };
}

export const p01: PuzzleLogic<P1Draft, P1Input> = {
  defaultDraft: {},
  parse: () => ({}),
  solve,
};
