// Book puzzle 90 — Seating Rearrangements
// n children sit in a row of n chairs. A transition = two children sitting next
// to each other swap seats (an adjacent transposition). Visit every one of the
// n! seatings with every transition an adjacent swap.
//
// The book's decrease-by-one construction inserts child n into every
// permutation of 1..n−1, alternating the direction of insertion (n moves
// right-to-left through one block of (n−1)! permutations, then left-to-right
// through the next block, and so on). Equivalently, the non-recursive
// Steinhaus–Johnson–Trotter (SJT) algorithm generates the same list:
//   • every child has a direction, initially all "left";
//   • a child is mobile if the neighbour in its direction holds a smaller number;
//   • move the largest mobile child one step in its direction;
//   • reverse the direction of every child larger than the one that moved.
// SJT performs exactly n! − 1 adjacent swaps and lists all n! permutations.
// The trace simulates every swap and replays the whole list independently.
import type { PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { factorial, reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P90Draft = { n: number };
export type P90Input = { n: number };

function parse(draft: P90Draft): P90Input {
  return { n: reqInt(draft.n, 'number of children n', 1, 6) };
}

function permView(
  order: number[],
  swapped: [number, number] | null,
  moveDir: 'left' | 'right' | null,
  visited: number,
  total: number,
  label: string,
  note: string,
): ViewSpec {
  return {
    kind: 'perm',
    label,
    order: order.slice(),
    swapped,
    moveDir,
    stats: [
      { label: 'Seatings visited', value: `${visited} / ${total}` },
      { label: 'Adjacent swaps', value: visited - 1 },
      { label: 'Current seating', value: order.join(' ') },
      { label: 'Last swap', value: swapped ? `seats ${swapped[0] + 1} ↔ ${swapped[1] + 1}` : '—' },
      { label: 'Moving child', value: swapped ? `${order[swapped[1] === swapped[0] + 1 ? swapped[1] : swapped[0]]}` : '—' },
    ],
    note,
  };
}

/** Return every element v that is mobile: the neighbour in its direction is smaller. */
function mobileElements(perm: number[], dir: Map<number, number>): { v: number; i: number; j: number }[] {
  const out: { v: number; i: number; j: number }[] = [];
  for (let i = 0; i < perm.length; i++) {
    const v = perm[i];
    const d = dir.get(v)!;
    const j = i + d;
    if (j >= 0 && j < perm.length && perm[j] < v) out.push({ v, i, j });
  }
  return out;
}

function solve(input: P90Input) {
  const n = input.n;
  const tr = new BookTrace();
  const total = factorial(n); // n!
  const expectedSwaps = total - 1;

  const perm = Array.from({ length: n }, (_, i) => i + 1);
  const dir = new Map<number, number>(perm.map((v) => [v, -1])); // −1 = left, +1 = right
  const dirText = () => perm.map((v) => `${v}${dir.get(v)! < 0 ? '←' : '→'}`).join(' ');
  const visitedPerms: number[][] = [perm.slice()];
  const swapLog: { v: number; from: number; to: number; dir: number }[] = [];
  const log: string[] = [];

  tr.push(
    `Initial seating ${perm.join(' ')} — directions: ${dirText()}`,
    permView(perm, null, null, 1, total, `Start: n = ${n} children, ${total} = ${n}! seatings to visit`, `Children are numbered 1..${n} by their initial seats. Each has a direction (← or →), initially all ←. A child is mobile when the neighbour in its direction is smaller. Repeatedly move the largest mobile child one seat in its direction, then reverse the direction of every child larger than it. The arrows below the cards show the current directions: ${dirText()}.`),
    `n = ${n}. Total seatings = n! = ${total}; the Steinhaus–Johnson–Trotter algorithm visits each exactly once with ${total} − 1 = ${expectedSwaps} adjacent swaps. Initial seating 1..${n}, all directions ←.`,
    true,
  );

  let swaps = 0;
  let guard = 0;
  while (true) {
    if (++guard > total + 5) throw new Error('internal: SJT did not terminate');
    const mobiles = mobileElements(perm, dir);
    if (mobiles.length === 0) break;
    // Largest mobile child
    let best = mobiles[0];
    for (const m of mobiles) if (m.v > best.v) best = m;
    const { v, i, j } = best;
    const d = dir.get(v)!;
    // Apply the adjacent swap
    [perm[i], perm[j]] = [perm[j], perm[i]];
    swaps++;
    swapLog.push({ v, from: i, to: j, dir: d });
    // Reverse directions of all children larger than v
    const reversed: number[] = [];
    for (const x of perm) {
      if (x > v) {
        dir.set(x, -dir.get(x)!);
        reversed.push(x);
      }
    }
    visitedPerms.push(perm.slice());
    log.push(`${swaps}: swap seats ${i + 1} and ${j + 1} (child ${v} ${d < 0 ? 'left' : 'right'}) -> ${perm.join(' ')}`);
    tr.push(
      `Swap ${swaps}: child ${v} moves ${d < 0 ? 'left' : 'right'} from seat ${i + 1} to seat ${j + 1} (swaps with child ${perm[i]})`,
      permView(perm, [i, j], d < 0 ? 'left' : 'right', visitedPerms.length, total, `Seating ${visitedPerms.length} of ${total}: ${perm.join(' ')}`, `Child ${v} was the largest mobile child, so it moves one seat ${d < 0 ? 'left' : 'right'} (arrow). Afterwards every child larger than ${v} reverses direction${reversed.length ? ` (${reversed.join(', ')})` : ' (there is none)'}. Directions now: ${dirText()} Cells highlighted: the two seats whose children exchanged places.`),
      `Child ${v} (largest mobile) swaps with child ${perm[i]} at seats ${i + 1} and ${j + 1}. Directions of children larger than ${v}: ${reversed.length ? reversed.join(', ') + ' reversed' : 'none'}. Seating: ${perm.join(' ')}.`,
      swaps === expectedSwaps,
    );
  }

  // ---- Independent replay & verification ----
  const replay = Array.from({ length: n }, (_, i) => i + 1);
  const rdir = new Map<number, number>(replay.map((x) => [x, -1]));
  let replayOk = true;
  const replayPerms: number[][] = [replay.slice()];
  for (let s = 0; s < swapLog.length; s++) {
    const rec = swapLog[s];
    const mobiles = mobileElements(replay, rdir);
    // Check the recorded child really was the largest mobile child and moved in its direction.
    let best = mobiles.length ? mobiles[0] : null;
    for (const m of mobiles) if (best === null || m.v > best.v) best = m;
    const pos = replay.indexOf(rec.v);
    if (!best || best.v !== rec.v || pos !== rec.from || pos + rdir.get(rec.v)! !== rec.to || rdir.get(rec.v)! !== rec.dir) {
      replayOk = false;
      break;
    }
    const j = rec.to;
    [replay[pos], replay[j]] = [replay[j], replay[pos]];
    for (const x of replay) if (x > rec.v) rdir.set(x, -rdir.get(x)!);
    replayPerms.push(replay.slice());
    if (replay.join(',') !== visitedPerms[s + 1].join(',')) { replayOk = false; break; }
  }
  const replayMatches = replayOk && replayPerms.length === visitedPerms.length;
  const allAdjacent = swapLog.every((r) => Math.abs(r.to - r.from) === 1) && swapLog.length === swaps;
  const keys = new Set(visitedPerms.map((p) => p.join(',')));
  const allDistinct = keys.size === visitedPerms.length && visitedPerms.length === total;
  // The set of visited permutations must be exactly the set of all n! permutations.
  const allPermsSet = new Set<string>();
  const build = (cur: number[], rest: number[]) => {
    if (rest.length === 0) { allPermsSet.add(cur.join(',')); return; }
    for (let i = 0; i < rest.length; i++) build([...cur, rest[i]], [...rest.slice(0, i), ...rest.slice(i + 1)]);
  };
  build([], Array.from({ length: n }, (_, i) => i + 1));
  const coversAll = allPermsSet.size === total && [...allPermsSet].every((k) => keys.has(k));
  const swapCountOk = swaps === expectedSwaps && swaps === total - 1;

  tr.push(
    `All ${total} = ${n}! seatings visited with ${swaps} adjacent swaps`,
    {
      kind: 'numbers',
      label: `Done: ${total} seatings, ${swaps} adjacent swaps`,
      items: [
        { value: total, label: `seatings = ${n}!`, tone: 'acid' },
        { value: swaps, label: `adjacent swaps = n! − 1`, tone: 'sky' },
        { value: n, label: 'children' },
        { value: 'all distinct', label: 'every seating appears exactly once', tone: 'teal' },
      ],
      stats: [
        { label: 'Seatings visited', value: `${visitedPerms.length} = ${total}` },
        { label: 'All seatings distinct', value: allDistinct ? 'yes' : 'NO' },
        { label: 'Visited set equals all n! permutations', value: coversAll ? 'yes' : 'NO' },
        { label: 'Every transition is an adjacent swap', value: allAdjacent ? 'yes' : 'NO' },
        { label: 'Adjacent swaps = n! − 1', value: `${swaps} = ${expectedSwaps}` },
        { label: 'Independent SJT replay matches every recorded seating', value: replayMatches ? 'yes' : 'NO' },
        { label: 'Last seating', value: n === 1 ? '1' : visitedPerms[visitedPerms.length - 1].join(' ') },
      ],
      note: n === 1
        ? 'With a single child there is only one seating and no swap is needed.'
        : `The list has ${total} seatings (${n}! = ${total}) and therefore ${total} − 1 = ${expectedSwaps} transitions, each swapping two children in neighbouring seats. The first seating is ${visitedPerms[0].join(' ')} and the last is ${visitedPerms[visitedPerms.length - 1].join(' ')}.`,
    },
    `Visited all ${total} = ${n}! seatings exactly once using ${swaps} adjacent swaps. The replay re-derived every move from the SJT mobile-child rule and reproduced the same sequence of seatings.`,
    true,
  );

  return bookResult(tr, {
    answer: `Yes — a sequence of ${swaps} adjacent swaps lists all ${total} = ${n}! seatings, each consecutive pair differing by one swap of neighbours`,
    answerLabel: 'All seating arrangements by adjacent swaps',
    summary: `Number the children 1..${n} in their initial seat order; a seating is then a permutation. The book builds the list by decrease-by-one: all permutations of ${n - 1} children are generated first (recursively), then child ${n} is inserted into every one of them, sweeping in alternating directions so that consecutive permutations differ only by an adjacent transposition. The non-recursive form of the same construction is the Steinhaus–Johnson–Trotter algorithm: give every child a direction (initially all ←), repeatedly move the largest “mobile” child (one whose neighbour in its direction is smaller) one seat in its direction, and reverse the directions of all children larger than it. It terminates after exactly n! − 1 = ${expectedSwaps} adjacent swaps, having visited all ${total} seatings once each.`,
    checks: [
      check('Seatings visited = n!', `${visitedPerms.length} = ${total}`, visitedPerms.length === total),
      check('All visited seatings are distinct', `${keys.size} distinct`, allDistinct),
      check('The visited set is exactly the set of all n! permutations', coversAll ? 'set equality' : 'missing/extra', coversAll),
      check('Every transition swaps two children in adjacent seats', `${swapLog.length} swaps`, allAdjacent),
      check('Number of swaps = n! − 1', `${swaps} = ${expectedSwaps}`, swapCountOk),
      check('Every move chose the largest mobile child and reversed larger children (independent replay)', replayMatches ? 'replayed all moves' : 'diverged', replayMatches),
      check('Every recorded seating contains each child 1..n exactly once', `${visitedPerms.length} seatings`, visitedPerms.every((p) => p.length === n && new Set(p).size === n && p.every((v) => v >= 1 && v <= n))),
      check('Initial seating is 1, 2, …, n', visitedPerms[0].join(' '), visitedPerms[0].every((v, i) => v === i + 1)),
    ],
    metrics: [
      { label: 'Children n', value: n },
      { label: 'Seatings n!', value: total },
      { label: 'Adjacent swaps n! − 1', value: swaps },
      { label: 'First seating', value: visitedPerms[0].join(' ') },
      { label: 'Last seating', value: visitedPerms[visitedPerms.length - 1].join(' ') },
      { label: 'Permutations checked', value: allPermsSet.size },
    ],
    explanation: [
      'Number the children 1..n according to their initial seats. Any seating arrangement is then a permutation of 1..n, and “two children sitting next to each other exchange seats” is exactly a transposition of two adjacent elements. The task is to list all n! permutations so that consecutive permutations differ by one adjacent swap.',
      'Decrease-by-one view (the book’s construction): suppose all permutations of 1..n−1 have been listed in such a way that consecutive ones differ by an adjacent swap. Take that list and insert the new child n into every possible position of each permutation: each insertion adds no swap at all — the relative order of 1..n−1 is unchanged, so two seatings that were adjacent swaps remain adjacent swaps after the same insertion. To move from the last insertion of one permutation to the first insertion of the next, insert n in alternating directions: sweep n right-to-left through the places of the first permutation, then left-to-right through the next, and so on. Each sweep consists of adjacent swaps of n with its neighbour, and consecutive permutations come out differing by exactly one adjacent swap.',
      'Non-recursive view (Steinhaus–Johnson–Trotter): attach a direction to each child, all initially ←. A child is mobile if the child sitting next to it in its direction is smaller. One step: find the largest mobile child, swap it with the neighbour in its direction, then reverse the direction of every child larger than it. The “largest mobile” rule makes the directions implement exactly the alternating left/right insertion sweeps of the recursive construction, so the generated list is the same.',
      'Why it visits every permutation exactly once: classical invariant of SJT — at every step the set of already generated permutations is an initial segment of the recursive alternating-insertion list; when the largest mobile child moves, it either slides a child n-like element through the current block of (n−1)! permutations (producing all insertions left-to-right or right-to-left) or, once it can no longer move, it rests at one end while the direction changes among the remaining children start the next block. Since the recursive list is exactly all n! permutations and each one arises once, SJT lists all n! permutations without repetition.',
      'Counting swaps: a list of n! distinct permutations needs n! − 1 transitions, and SJT uses exactly one adjacent swap per transition, so it performs n! − 1 swaps. For n = 3 the list is 123 → 132 → 312 → 321 → 231 → 213 (5 swaps); for n = 4 the recursive-left/right insertion of 4 sweeps through the n = 3 list and produces all 24 permutations in 23 swaps.',
      `For n = ${n}: the trace visits ${total} = ${n}! seatings using ${swaps} adjacent swaps. An independent replay recomputes the largest mobile child from scratch at every step and reproduces every recorded seating, so the sequence is genuinely generated by the SJT rule; a set comparison confirms that the visited seatings are exactly all ${total} permutations of 1..${n}.`,
      'Complexity: generating all permutations takes Θ(n·n!) time (n! permutations of length n; the swap itself is O(1) amortised with a position array), and Θ(n·n!) output; memory is Θ(n) beyond the output. For n = 6 there are 720 seatings and 719 swaps; the 721 recorded frames exceed the trace buffer, so the collector samples intermediate frames while keeping the exact totalSteps = 721.',
    ],
    javaOutput: [
      `  n = ${n}, seating arrangements = n! = ${total}`,
      `  swaps = n! - 1 = ${swaps}`,
      ...(log.length <= 60 ? log.map((l) => `  ${l}`) : [...log.slice(0, 20).map((l) => `  ${l}`), `  ... (${log.length - 30} swaps omitted) ...`, ...log.slice(-10).map((l) => `  ${l}`)]),
      `  all distinct = ${allDistinct}, covers all permutations = ${coversAll}, every step adjacent = ${allAdjacent}`,
      `  replay matches = ${replayMatches}`,
    ].join('\n'),
  });
}

export const p90: PuzzleLogic<P90Draft, P90Input> = {
  defaultDraft: { n: 4 },
  presets: [
    { label: 'Default n = 4 (24 seatings, 23 adjacent swaps)', draft: { n: 4 } },
    { label: 'Smallest n = 1 (1 seating, 0 swaps)', draft: { n: 1 } },
    { label: 'n = 2 (2 seatings, 1 swap)', draft: { n: 2 } },
    { label: 'Book list n = 3 (6 seatings, 5 swaps)', draft: { n: 3 } },
    { label: 'n = 5 (120 seatings, 119 swaps)', draft: { n: 5 } },
    { label: 'Largest n = 6 (720 seatings, 719 swaps, sampled trace)', draft: { n: 6 } },
  ],
  parse,
  solve,
};
