// Book puzzle 75 — Gas Station Inspections
// n stations at 1, 2, …, n on a line (unit spacing d = 1; multiply by d for
// general spacing). The inspector starts at station 1, must visit station 1
// again (so station 1 is visited twice in total), must visit station n twice,
// and stations 2..n−1 must all be visited the same number of times (the number
// is free). Every pass through a station counts as a visit. Minimize the tour
// length = number of unit steps, since the tour starts at 1 and moves between
// neighbouring stations (each step changes the station by ±1).
//   Even n: tour 1,2,1,2, 3,4,3,4, …, n−1,n,n−1,n has 2n visits and
//           (2n−1)d length. Lower bound: station n must be visited twice, so
//           n−1 is passed at least twice, inductively every intermediate at
//           least twice; plus station 1 twice → at least 2n visits → 2n−1 steps.
//   Odd n:  no tour can visit all intermediates exactly twice (induction from
//           n = 3), so each intermediate is visited at least 3 times. Lower
//           bound: 2 + 2 + 3(n−2) = 3n−2 visits → 3n−3 = 3(n−1) steps. The
//           obvious tour 1,2,…,n,n−1,…,2,1,2,…,n attains it.
import type { PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P75Draft = { n: number };
export type P75Input = { n: number };

function parse(draft: P75Draft): P75Input {
  return { n: reqInt(draft.n, 'number of stations n', 2, 12) };
}

function tourFor(n: number): number[] {
  if (n % 2 === 0) {
    const t: number[] = [];
    for (let k = 1; k <= n / 2; k++) t.push(2 * k - 1, 2 * k, 2 * k - 1, 2 * k);
    return t;
  }
  const t: number[] = [];
  for (let i = 1; i <= n; i++) t.push(i);
  for (let i = n - 1; i >= 1; i--) t.push(i);
  for (let i = 2; i <= n; i++) t.push(i);
  return t;
}

function visitView(n: number, tour: number[], pos: number, counts: number[], label: string, note: string, intermediateTarget: number): ViewSpec {
  const current = tour[pos];
  const steps = pos;
  return {
    kind: 'tokens',
    label,
    items: Array.from({ length: n }, (_, i) => {
      const s = i + 1;
      const isCurrent = s === current;
      return {
        text: String(s),
        sub: `${counts[i]} visit${counts[i] === 1 ? '' : 's'}`,
        tone: isCurrent ? ('acid' as const) : s === 1 ? ('sky' as const) : s === n ? ('violet' as const) : counts[i] === intermediateTarget && intermediateTarget > 0 ? ('teal' as const) : ('muted' as const),
        ring: isCurrent,
      };
    }),
    columns: n > 8 ? 6 : 4,
    stats: [
      { label: 'Step', value: `${steps} / ${tour.length - 1}` },
      { label: 'Distance travelled', value: `${steps}${steps === 1 ? ' unit' : ' units'} (× d)` },
      { label: 'Currently at', value: `station ${current}` },
      { label: 'Remaining steps', value: tour.length - 1 - steps },
    ],
    note,
  };
}

function solve(input: P75Input) {
  const n = input.n;
  const tr = new BookTrace();
  const tour = tourFor(n);
  const counts = Array(n).fill(0);
  const even = n % 2 === 0;
  const length = tour.length - 1;
  const optimum = even ? 2 * n - 1 : 3 * (n - 1);
  const interTarget = even ? 2 : 3;
  const lowerVisits = even ? 2 * n : 3 * n - 2;
  const obviousLength = 3 * (n - 1);

  // Initial frame (before any move: at station 1, first visit). Counts shown are after counting visit 1.
  counts[0] = 1;
  tr.push(
    'Start at station 1 (first visit)',
    visitView(n, tour, 0, counts, `${n} stations along a highway`, `Stations 1..${n} are equally spaced (distance d between neighbours; lengths below are in units of d). The inspector starts at station 1. He must visit station 1 once more (2 visits total) and station ${n} twice; stations 2..${n - 1} must all be visited the same number of times.`, interTarget),
    `n = ${n} is ${even ? 'even' : 'odd'}. Tour under test: ${tour.slice(0, 8).join(', ')}${tour.length > 8 ? ', …' : ''}. Target visit counts: station 1 = 2, station ${n} = 2, every intermediate station = ${interTarget}.`,
    true,
  );

  let legalSteps = true;
  for (let pos = 1; pos < tour.length; pos++) {
    const prev = tour[pos - 1];
    const cur = tour[pos];
    if (Math.abs(cur - prev) !== 1) legalSteps = false;
    counts[cur - 1]++;
    const isLast = pos === tour.length - 1;
    tr.push(
      `Step ${pos}: station ${prev} → station ${cur} (visit #${counts[cur - 1]})`,
      visitView(n, tour, pos, counts, `At station ${cur}`, `The inspector moves one station ${cur > prev ? 'right' : 'left'} along the highway, from ${prev} to ${cur}. Station ${cur} has now been visited ${counts[cur - 1]} time${counts[cur - 1] === 1 ? '' : 's'}. Each step contributes d to the tour length.`, interTarget),
      `Move ${prev} → ${cur}. Visits so far: [${counts.join(', ')}].`,
      isLast,
    );
  }

  const station1Count = counts[0];
  const stationNCount = counts[n - 1];
  const interCounts = counts.slice(1, n - 1);
  const interEqual = interCounts.every((c) => c === interCounts[0]);
  const allAtTarget = station1Count === 2 && stationNCount === 2 && interEqual && (interCounts.length === 0 || interCounts[0] === interTarget);
  const endAtN = tour[tour.length - 1] === n;
  const totalVisits = counts.reduce((a, b) => a + b, 0);

  tr.push(
    `Tour complete in ${length}d — optimal for ${even ? 'even' : 'odd'} n`,
    {
      kind: 'numbers',
      label: `${even ? 'Even' : 'Odd'} n = ${n}: optimal tour`,
      items: [
        { value: `${length}d`, label: 'tour length (optimal)', tone: 'acid' },
        { value: `${totalVisits}`, label: 'total station visits' },
        { value: even ? `${2 * n - 1}d` : `${3 * (n - 1)}d`, label: 'lower bound on length', tone: 'sky' },
        { value: even ? `${obviousLength}d` : `${obviousLength}d`, label: 'length of obvious tour' },
      ],
      stats: [
        { label: 'Station 1 visits', value: station1Count },
        { label: 'Station n visits', value: stationNCount },
        { label: 'Intermediate visits', value: interCounts.length ? `${interCounts.join(', ')}` : 'none' },
        { label: 'Tour length / optimum', value: `${length} / ${optimum}` },
      ],
      note: even
        ? `For even n, each pair of stations (1,2), (3,4), …, (n−1,n) is inspected by bouncing: out to the even station and straight back to its odd partner. Every station is visited exactly twice (2n visits → 2n−1 steps), so the lower bound is met. The “obvious” round trip of length ${obviousLength}d is longer for n > 2.`
        : `For odd n, no tour can visit all intermediate stations only twice; each must be visited at least 3 times. The obvious tour reaches the lower bound 2 + 2 + 3(n−2) = ${lowerVisits} visits → ${3 * (n - 1)}d.`,
    },
    `Tour length = ${length} unit steps × d. Station 1 visited ${station1Count} times, station ${n} visited ${stationNCount} times, intermediate stations visited ${interCounts.join(', ') || '—'} times. Length equals the optimum ${optimum}d for ${even ? 'even' : 'odd'} n.`,
    true,
  );

  return bookResult(tr, {
    answer: even
      ? `Yes for even n — optimal tour length ${length}d (${2 * n - 1}d), shorter than the obvious ${obviousLength}d`
      : `Yes for odd n — the obvious tour is optimal: length ${length}d (3(n−1)d)`,
    answerLabel: 'Is the obvious tour shortest?',
    summary: even
      ? `For even n = ${n}, the tour bounces between (1,2), (3,4), …, (${n - 1},${n}), visiting every station exactly twice. It has 2n = ${totalVisits} visits and length (2n−1)d = ${length}d. The book's lower bound is 2n visits because station n (twice) forces every intermediate station to be visited at least twice, plus station 1 twice; so this tour is optimal. The obvious round trip 1→n→1→n has length ${obviousLength}d, which is longer for n > 2.`
      : `For odd n = ${n}, the obvious tour 1,2,…,n,n−1,…,2,1,2,…,n has length 3(n−1)d = ${length}d and visits station 1 twice, station n twice, and every intermediate station three times. The book proves that for odd n no valid tour can visit all intermediates only twice, so each needs at least 3 visits; the resulting lower bound 2 + 2 + 3(n−2) = ${lowerVisits} visits → ${3 * (n - 1)} steps is met. Hence the obvious tour is optimal.`,
    checks: [
      check('Starts at station 1 and takes single-station steps', `${tour.length} visits`, tour[0] === 1 && legalSteps),
      check('Ends at station n', `station ${tour[tour.length - 1]}`, endAtN),
      check('Station 1 visited exactly twice', `${station1Count}`, station1Count === 2),
      check('Station n visited exactly twice', `${stationNCount}`, stationNCount === 2),
      check('All intermediate stations visited equally often', interCounts.length ? `${interCounts.join(', ')} (target ${interTarget})` : 'no intermediate stations', interEqual && (interCounts.length === 0 || interCounts[0] === interTarget)),
      check('Tour length equals the optimal formula', `${length} = ${optimum} (× d)`, length === optimum),
      check('Total visits equals the lower bound', `${totalVisits} = ${lowerVisits}`, totalVisits === lowerVisits),
      ...(even && n > 2 ? [check('Optimal tour is shorter than the obvious tour', `${length}d < ${obviousLength}d`, length < obviousLength)] : []),
    ],
    metrics: [
      { label: 'Stations n', value: n },
      { label: 'Parity of n', value: even ? 'even' : 'odd' },
      { label: 'Tour length (in d)', value: length },
      { label: 'Optimal length', value: optimum },
      { label: 'Obvious tour length', value: obviousLength },
      { label: 'Total visits', value: totalVisits },
      { label: 'Visits per intermediate station', value: interCounts.length ? interTarget : '—' },
    ],
    explanation: [
      'Model the highway as the integer line 1, 2, …, n with gap d between neighbours. A tour is a walk that changes its station by ±1 at every step, so its length is d times its number of steps. Passing a station always counts as visiting it, so intermediate stations on the way are visited automatically.',
      'Lower bound on visits: station n must be visited twice. Any time the inspector arrives at n or leaves n, station n−1 is passed, so n−1 is visited at least twice. Each visit to n−1 (other than possibly the final stop) forces a pass through n−2, so n−2 is visited at least twice; inductively every station 2..n−1 is visited at least twice. Station 1 is visited twice by the rules.',
      'Even n: the lower bound is 2n visits, hence at least 2n−1 steps and length (2n−1)d. The tour 1,2,1,2, 3,4,3,4, …, n−1,n,n−1,n has exactly 2n visits: within each pair (2k−1, 2k) it goes 2k−1 → 2k → 2k−1 → 2k, then moves directly to the next odd station 2k+1 (one step). Wait — when moving from 2k to 2k+1 that is a single step, and station 2k+1 begins its block with its first visit. Counting each block: 2k−1 is visited at its block start and on the bounce (2 times); 2k is visited on arrival and at the end of the block (2 times); the move to the next odd station is just the first visit of the next block. Total visits 4 per pair = 2n, steps 2n−1. For n = 2 the same tour is 1,2,1,2 with length 3d, equal to the obvious tour.',
      'Odd n: the book shows by induction (base n = 3) that no valid tour visits every intermediate station exactly twice. Since all intermediates must be visited equally often, that common number is at least 3. The lower bound on visits becomes 2 (station 1) + 3(n−2) (intermediates) + 2 (station n) = 3n−2, i.e. at least 3n−3 steps and length 3(n−1)d.',
      'Odd n — the obvious tour 1, 2, …, n−1, n, n−1, …, 2, 1, 2, …, n−1, n has exactly that many visits: station 1 at the start and at the turn (2), station n at the turn and at the end (2), each intermediate station once on the outward leg, once coming back, and once on the final leg (3). Its length is (n−1) + (n−1) + (n−1) = 3(n−1) steps, so it meets the lower bound and is optimal.',
      'Base case of the odd induction (n = 3): station 3 must be visited twice and station 1 twice. Reaching station 3 from station 1 forces passes through station 2; a short case check shows station 2 cannot be visited only twice (going out, back, and out again requires three passes), so it must be visited at least three times.',
      `For n = ${n}: tour length ${length}d, lower bound ${optimum}d, total visits ${totalVisits}; station 1 visited ${station1Count}×, station ${n} visited ${stationNCount}×, intermediates ${interCounts.join(', ') || '—'} times. The obvious tour length is ${obviousLength}d.`,
      'Complexity: the tour has O(n) visits; simulating it takes O(n) time and O(n) space for visit counts.',
    ],
    javaOutput: [
      `  n = ${n} (${even ? 'even' : 'odd'})`,
      `  tour = [${tour.join(', ')}]`,
      `  steps = ${length}, length = ${length}d`,
      `  visit counts: [${counts.join(', ')}]`,
      `  optimum for ${even ? 'even' : 'odd'} n = ${optimum}d`,
      even && n > 2
        ? `  obvious tour length = ${obviousLength}d (not optimal)`
        : `  obvious tour is ${even ? 'also optimal for n = 2' : 'optimal for odd n'}`,
    ].join('\n'),
  });
}

export const p75: PuzzleLogic<P75Draft, P75Input> = {
  defaultDraft: { n: 6 },
  presets: [
    { label: 'Even n = 6 (optimal 11d; obvious 15d)', draft: { n: 6 } },
    { label: 'Book even example n = 8 (optimal 15d)', draft: { n: 8 } },
    { label: 'Book odd example n = 7 (obvious 18d is optimal)', draft: { n: 7 } },
    { label: 'Smallest odd n = 3 (6d)', draft: { n: 3 } },
    { label: 'Smallest even n = 2 (3d, tie)', draft: { n: 2 } },
    { label: 'Even n = 10 (Dudeney’s Stepping Stones size)', draft: { n: 10 } },
  ],
  parse,
  solve,
};
