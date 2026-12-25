// Puzzle 7 — Bridge Crossing at Night
// Java: Assignment3Puzzles.solveBridgeCrossing()
// Translation notes:
//  - State encoding is identical: state = (crossedMask << 1) | torchSide.
//    torch = state & 1, crossed = state >> 1. Bit i of crossed is 1 when person i is
//    on the far bank. Torch 0 = starting bank, 1 = far bank.
//  - Dijkstra's priority queue is preserved (array-backed binary min-heap). Entries are
//    [cost, state]; stale entries are skipped with `cost > minimumCost[state]`.
//  - The original hardcodes four crossing times {1, 2, 5, 10} and the constants 17 and
//    "greedy gives 19". Times are configurable (2..5 people). The literal question
//    "Can cross in 17 minutes?" is kept; the greedy note is only printed for the
//    original four times because it is data-dependent.
import { InputError, TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P7Draft = { timesText: string };
export type P7Input = { times: number[] };

type HeapEntry = { cost: number; state: number; seq: number };

class MinHeap {
  private items: HeapEntry[] = [];
  private seq = 0;
  get size(): number {
    return this.items.length;
  }
  /** Snapshot sorted by (cost, insertion order) for display. */
  sorted(): [number, number][] {
    return [...this.items]
      .sort((a, b) => a.cost - b.cost || a.seq - b.seq)
      .map((e) => [e.cost, e.state] as [number, number]);
  }
  push(cost: number, state: number): void {
    const entry: HeapEntry = { cost, state, seq: this.seq++ };
    const a = this.items;
    a.push(entry);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.less(a[i], a[p])) {
        [a[i], a[p]] = [a[p], a[i]];
        i = p;
      } else break;
    }
  }
  pop(): HeapEntry | undefined {
    const a = this.items;
    if (a.length === 0) return undefined;
    const top = a[0];
    const last = a.pop() as HeapEntry;
    if (a.length > 0) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1;
        const r = l + 1;
        let m = i;
        if (l < a.length && this.less(a[l], a[m])) m = l;
        if (r < a.length && this.less(a[r], a[m])) m = r;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]];
        i = m;
      }
    }
    return top;
  }
  private less(a: HeapEntry, b: HeapEntry): boolean {
    return a.cost < b.cost || (a.cost === b.cost && a.seq < b.seq);
  }
}

export type P7Attempt = {
  kind: 'single' | 'pair';
  persons: number[]; // indices
  times: number[];
  next: number;
  nextCost: number;
  accepted: boolean;
  previous?: number;
};

export type P7PathStep = { state: number; cost: number; desc: string | null };

export type P7State = {
  times: number[];
  phase: 'init' | 'poll' | 'skip' | 'relax' | 'goal' | 'path' | 'done';
  state: number;
  cost: number;
  torch: number;
  crossed: number;
  dist: number[]; // Infinity for unreached
  parent: number[];
  moveDesc: (string | null)[];
  pq: [number, number][];
  settled: number[];
  attempt?: P7Attempt;
  pathSteps?: P7PathStep[];
  pathIndex?: number;
  goalState: number;
};

function parse(draft: P7Draft): P7Input {
  const raw = (draft.timesText ?? '').trim();
  if (raw === '') throw new InputError('Enter crossing times, e.g. 1, 2, 5, 10.');
  const parts = raw.split(/[\s,;]+/).filter(Boolean);
  if (parts.length < 2 || parts.length > 5) throw new InputError('Enter between 2 and 5 people (each needs a crossing time).');
  const times = parts.map((part) => {
    if (!/^\d+$/.test(part)) throw new InputError(`"${part}" is not a whole number of minutes.`);
    const v = Number(part);
    if (v < 1 || v > 60) throw new InputError('Each crossing time must be between 1 and 60 minutes.');
    return v;
  });
  return { times };
}

function formatMove(torch: number, persons: number[], times: number[], step: number): string {
  const arrow = torch === 0 ? '-> ' : '<- ';
  if (persons.length === 1) {
    return `${arrow}Person(${times[0]}m) [${step} min]`;
  }
  return `${arrow}Persons(${times[0]}m, ${times[1]}m) [${step} min]`;
}

function solve(input: P7Input): SolveOutput {
  const personCrossingTimes = [...input.times];
  const k = personCrossingTimes.length;
  const allMask = (1 << k) - 1;
  const startState = 0;
  const goalState = (allMask << 1) | 1;
  const size = goalState + 1;
  const minimumCost: number[] = new Array(size).fill(Infinity);
  const parentState: number[] = new Array(size).fill(-1);
  const moveDescription: (string | null)[] = new Array(size).fill(null);
  const settled: number[] = [];
  const heap = new MinHeap();
  const tr = new TraceCollector();
  let relaxations = 0;
  let lastCurrent = 0;

  const snap = (
    phase: P7State['phase'],
    state: number,
    cost: number,
    extra?: Partial<P7State>,
  ): P7State => ({
    times: [...personCrossingTimes],
    phase,
    state,
    cost,
    torch: state & 1,
    crossed: state >> 1,
    dist: [...minimumCost],
    parent: [...parentState],
    moveDesc: [...moveDescription],
    pq: heap.sorted(),
    settled: [...settled],
    goalState,
    ...extra,
  });

  minimumCost[startState] = 0;
  heap.push(0, startState);
  tr.push('Initialize Dijkstra', snap('init', startState, 0), {
    detail: `dist[${startState}] = 0. State = (crossed mask << 1) | torch side. Start 0 = nobody across, torch on the start bank. Goal ${goalState} = everyone across, torch on the far bank.`,
  });

  while (heap.size > 0) {
    const current = heap.pop() as HeapEntry;
    const cost = current.cost;
    const state = current.state;
    if (cost > minimumCost[state]) {
      tr.push(`Skip stale entry (cost ${cost})`, snap('skip', state, cost), {
        detail: `dist[${state}] has already improved to ${minimumCost[state]}, so (${cost}, ${state}) in the priority queue is outdated and ignored.`,
      });
      continue;
    }
    lastCurrent = state;
    settled.push(state);
    tr.push(`Settle state ${state} at ${cost} min`, snap('poll', state, cost), {
      detail: `Dequeued (${cost}, ${state}): torch on the ${(state & 1) === 0 ? 'start' : 'far'} bank, across mask ${(state >> 1).toString(2).padStart(k, '0')}.`,
    });
    if (state === goalState) {
      tr.push('Goal state settled', snap('goal', state, cost), {
        detail: `All ${k} people and the torch are on the far bank with total time ${cost} min. Dijkstra finalises this shortest distance.`,
        important: true,
      });
      break;
    }
    const torch = state & 1;
    const crossed = state >> 1;
    for (let i = 0; i < k; i++) {
      if (((crossed >> i) & 1) !== torch) continue;
      // Single-person crossing
      {
        const next1 = ((crossed ^ (1 << i)) << 1) | (torch ^ 1);
        const nextCost = cost + personCrossingTimes[i];
        const accepted = nextCost < minimumCost[next1];
        if (accepted) {
          minimumCost[next1] = nextCost;
          parentState[next1] = state;
          moveDescription[next1] = formatMove(torch, [i], [personCrossingTimes[i]], personCrossingTimes[i]);
          heap.push(nextCost, next1);
          relaxations++;
        }
        tr.push(
          `${accepted ? 'Relax' : 'Keep'} single crossing: person ${personCrossingTimes[i]}m → state ${next1}`,
          snap('relax', state, cost, {
            attempt: {
              kind: 'single',
              persons: [i],
              times: [personCrossingTimes[i]],
              next: next1,
              nextCost,
              accepted,
              previous: accepted ? Infinity : minimumCost[next1],
            },
          }),
          {
            detail: accepted
              ? `dist[${next1}] improves to ${nextCost} via state ${state}; parent[${next1}] = ${state}. Push (${nextCost}, ${next1}).`
              : `Candidate ${nextCost} is not better than dist[${next1}] = ${minimumCost[next1]}. No update.`,
          },
        );
      }
      // Pair crossing
      for (let j = i + 1; j < k; j++) {
        if (((crossed >> j) & 1) !== torch) continue;
        const next2 = ((crossed ^ (1 << i) ^ (1 << j)) << 1) | (torch ^ 1);
        const step = Math.max(personCrossingTimes[i], personCrossingTimes[j]);
        const nextCost = cost + step;
        const accepted = nextCost < minimumCost[next2];
        if (accepted) {
          minimumCost[next2] = nextCost;
          parentState[next2] = state;
          moveDescription[next2] = formatMove(
            torch,
            [i, j],
            [personCrossingTimes[i], personCrossingTimes[j]],
            step,
          );
          heap.push(nextCost, next2);
          relaxations++;
        }
        tr.push(
          `${accepted ? 'Relax' : 'Keep'} pair crossing: persons ${personCrossingTimes[i]}m & ${personCrossingTimes[j]}m → state ${next2}`,
          snap('relax', state, cost, {
            attempt: {
              kind: 'pair',
              persons: [i, j],
              times: [personCrossingTimes[i], personCrossingTimes[j]],
              next: next2,
              nextCost,
              accepted,
              previous: accepted ? Infinity : minimumCost[next2],
            },
          }),
          {
            detail: accepted
              ? `They cross together in max(${personCrossingTimes[i]}, ${personCrossingTimes[j]}) = ${step} min. dist[${next2}] = ${nextCost}; parent[${next2}] = ${state}. Push (${nextCost}, ${next2}).`
              : `Candidate ${nextCost} is not better than dist[${next2}] = ${minimumCost[next2]}. No update.`,
          },
        );
      }
    }
  }

  // Reconstruct the optimal trip list from the parent chain (same loop as Java).
  const steps: string[] = [];
  for (let s = goalState; s !== startState; s = parentState[s]) steps.push(moveDescription[s] as string);
  steps.reverse();

  // Build a detailed path for path-following frames.
  const chain: number[] = [];
  for (let s = goalState; s !== startState; s = parentState[s]) chain.push(s);
  chain.push(startState);
  chain.reverse();
  const pathSteps: P7PathStep[] = chain.map((s, idx) => ({
    state: s,
    cost: minimumCost[s],
    desc: idx === 0 ? null : moveDescription[s],
  }));

  for (let i = 0; i < pathSteps.length; i++) {
    const st = pathSteps[i];
    const isLast = i === pathSteps.length - 1;
    tr.push(
      isLast ? `Optimal tour: ${minimumCost[goalState]} min in ${steps.length} trips` : `Follow optimal path: step ${i} of ${steps.length}`,
      snap(isLast ? 'done' : 'path', st.state, st.cost, { pathSteps: pathSteps.map((p) => ({ ...p })), pathIndex: i }),
      {
        detail:
          i === 0
            ? `Everyone starts on the near bank; state ${st.state}, cumulative time 0 min.`
            : `Trip ${i}: ${st.desc} → state ${st.state}, cumulative time ${st.cost} min.`,
        important: isLast,
      },
    );
  }

  const optimal = minimumCost[goalState];
  const isDefault = personCrossingTimes.join(',') === '1,2,5,10';
  const javaOutput = [
    `  Can cross in 17 minutes? ${optimal <= 17 ? 'YES' : 'NO'}`,
    isDefault
      ? `  Optimal time: ${optimal} min (greedy gives 19 min)`
      : `  Optimal time: ${optimal} min`,
    ...steps.map((s, i) => `  Trip ${i + 1}: ${s}`),
  ].join('\n');

  const frames = tr.finish();
  return {
    ...frames,
    answer: `${optimal} min`,
    answerLabel: 'Optimal crossing time',
    summary: `${optimal <= 17 ? 'Yes — the group' : 'The group'} can cross in ${optimal} minutes using ${steps.length} trips.${isDefault ? ' The obvious greedy plan takes 19 minutes, so the optimum saves 2 minutes.' : ''}`,
    checks: [
      { label: 'Goal settled by Dijkstra', value: `state ${goalState}`, ok: Number.isFinite(optimal) },
      { label: 'Sum of trip costs = optimum', value: `${steps.length} trips`, ok: pathSteps[pathSteps.length - 1]?.cost === optimal },
      { label: 'Within 17 minutes?', value: optimal <= 17 ? 'YES' : 'NO', ok: optimal <= 17 },
    ],
    metrics: [
      { label: 'Optimal time', value: `${optimal} min` },
      { label: 'Trips', value: steps.length },
      { label: 'States settled', value: settled.length || undefined },
      { label: 'Relaxations', value: relaxations },
      { label: 'People', value: k },
    ].filter((m) => m.value !== undefined) as { label: string; value: string | number }[],
    explanation: [
      'A state packs who is on the far bank (bitmask) and where the torch is (lowest bit). Only people on the torch\'s bank may cross, alone or in a pair; a pair costs the slower person\'s time.',
      'The state graph has positive edge weights (crossing times), so Dijkstra\'s algorithm settles states in nondecreasing order of total time. The first time the goal state is settled, its distance is optimal.',
      `The optimal tour uses ${steps.length} trips for ${optimal} minutes:`,
      ...steps.map((s, i) => `Trip ${i + 1}: ${s}`),
      isDefault
        ? 'A naive greedy plan lets the fastest person (1 min) escort everyone: 1&10 over (10), 1 back (1), 1&5 over (5), 1 back (1), 1&2 over (2) = 19 minutes. Dijkstra instead discovers that sending 5 and 10 together (10 min) while 1 and 2 shuttle the torch costs only 17 minutes.'
        : 'For custom crossing times the same Dijkstra search runs over the state space; the parent chain is reconstructed exactly as in the Java method to list the trips.',
    ],
    javaOutput,
  };
}

export const p07: PuzzleLogic<P7Draft, P7Input> = {
  defaultDraft: { timesText: '1, 2, 5, 10' },
  presets: [
    { label: 'Classic bridge (1, 2, 5, 10)', draft: { timesText: '1, 2, 5, 10' } },
    { label: 'Two fast walkers (1, 2)', draft: { timesText: '1, 2' } },
    { label: 'Five people (1, 3, 6, 8, 12)', draft: { timesText: '1, 3, 6, 8, 12' } },
  ],
  parse,
  solve,
};
