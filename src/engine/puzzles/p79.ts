// Book puzzle 79 — Locker Doors
// n lockers, initially closed. Pass i toggles every i-th locker (i, 2i, 3i, …).
// Door k is toggled once per divisor of k, so it ends open iff k has an odd
// number of divisors — iff k is a perfect square. Answer: ⌊√n⌋ open doors.
// The trace simulates every pass and toggles and compares with the squares.
import type { PuzzleLogic } from '../types';
import type { GridCell, ViewSpec } from '../bookView';
import { reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P79Draft = { n: number };
export type P79Input = { n: number };

function parse(draft: P79Draft): P79Input {
  return { n: reqInt(draft.n, 'number of lockers n', 1, 100) };
}

function divisorCount(k: number): number {
  let c = 0;
  for (let d = 1; d <= k; d++) if (k % d === 0) c++;
  return c;
}

function lockerView(n: number, open: boolean[], pass: number, changed: number[], label: string, note: string): ViewSpec {
  const cols = Math.min(n, n <= 12 ? n : n <= 40 ? 10 : 20);
  const cells: GridCell[][] = [];
  for (let start = 0; start < n; start += cols) {
    const row: GridCell[] = [];
    for (let k = start; k < Math.min(n, start + cols); k++) {
      row.push({
        text: String(k + 1),
        sub: open[k] ? 'open' : 'closed',
        tone: open[k] ? 'acid' : 'muted',
        ring: changed.includes(k),
      });
    }
    cells.push(row);
  }
  const openCount = open.filter(Boolean).length;
  return {
    kind: 'grid',
    label,
    cells,
    cellSize: n <= 12 ? 'md' : n <= 24 ? 'sm' : 'xs',
    stats: [
      { label: 'Pass', value: `${pass} / ${n}` },
      { label: 'Open doors', value: openCount },
      { label: 'Closed doors', value: n - openCount },
      { label: 'Perfect squares ≤ n', value: Math.floor(Math.sqrt(n)) },
    ],
    note,
  };
}

function solve(input: P79Input) {
  const n = input.n;
  const tr = new BookTrace();
  const open: boolean[] = Array(n).fill(false);
  const squares = Array.from({ length: Math.floor(Math.sqrt(n)) }, (_, i) => (i + 1) * (i + 1));
  const squareSet = new Set(squares);
  const toggleCount: number[] = Array(n).fill(0);
  const maxPassFrames = 60;

  tr.push(
    'All lockers closed',
    lockerView(n, open, 0, [], 'Start: every door closed', `There are n = ${n} lockers, numbered 1..${n}, all initially closed. On pass i the inspector walks the hallway and toggles lockers i, 2i, 3i, … (every multiple of i). Open doors are highlighted green; rings show doors toggled on this pass.`),
    `Each pass i toggles multiples of i. A door k ends open iff it is toggled an odd number of times, and door k is toggled on pass i exactly when i divides k.`,
    true,
  );

  for (let i = 1; i <= n; i++) {
    const changed: number[] = [];
    for (let k = i; k <= n; k += i) {
      open[k - 1] = !open[k - 1];
      toggleCount[k - 1]++;
      changed.push(k - 1);
    }
    const allToggles = n - Math.floor(n / i) < 8 || i <= 12;
    // For large n only record the first 12 passes and the final pass to keep the trace readable.
    if (i <= maxPassFrames || i === n) {
      tr.push(
        `Pass ${i}: toggle every ${i}${i === 1 ? 'st' : i === 2 ? 'nd' : i === 3 ? 'rd' : 'th'} locker (${changed.length} door${changed.length === 1 ? '' : 's'})`,
        lockerView(n, open, i, changed, `After pass ${i}`, `Lockers toggled: ${changed.map((k) => k + 1).join(', ')}. ${changed.length} toggle${changed.length === 1 ? '' : 's'}; now ${open.filter(Boolean).length} door${open.filter(Boolean).length === 1 ? '' : 's'} open.${allToggles ? '' : ' (Only selected passes are shown in the trace; all n passes are simulated.)'}`),
        `Pass ${i} toggles lockers ${i}, ${2 * i <= n ? `${2 * i}, ` : ''}${3 * i <= n ? `${3 * i}, … ` : ''}— ${changed.length} door${changed.length === 1 ? '' : 's'} in total.`,
        i === n,
      );
    }
  }

  const openList = open.map((v, k) => (v ? k + 1 : 0)).filter(Boolean);
  const actualClosed = open.filter((v) => !v).length;
  const matchesSquares = openList.length === squares.length && openList.every((x) => squareSet.has(x));
  const simToggleCounts = Array.from({ length: n }, (_, k) => divisorCount(k + 1));
  const togglesMatchDivisors = toggleCount.every((c, k) => c === simToggleCounts[k]);
  const squareParity = squares.every((s) => divisorCount(s) % 2 === 1);
  const nonsquareParity = Array.from({ length: n }, (_, k) => k + 1).filter((k) => !squareSet.has(k)).every((k) => divisorCount(k) % 2 === 0);
  const lastPassTogglesOne = toggleCount[n - 1] === divisorCount(n);
  const changes = openList.map((k) => (k % 2 === 1 ? k : -k));
  const finalChanges = changes.reduce((a, b) => a + Math.sign(b), 0);

  tr.push(
    `After ${n} passes: ${openList.length} open doors = ⌊√${n}⌋ = ${Math.floor(Math.sqrt(n))}`,
    {
      kind: 'numbers',
      label: 'Final state',
      items: [
        { value: openList.length, label: `open doors out of ${n}`, tone: 'acid' },
        { value: Math.floor(Math.sqrt(n)), label: '⌊√n⌋', tone: 'sky' },
        { value: actualClosed, label: 'closed doors' },
        { value: squares.join(', '), label: 'perfect squares ≤ n — exactly the open doors', tone: 'violet' },
      ],
      stats: [
        { label: 'Open locker numbers', value: openList.join(', ') || 'none' },
        { label: 'Squares of 1..⌊√n⌋', value: squares.join(', ') || 'none' },
        { label: 'Open set equals squares', value: matchesSquares ? 'yes' : 'no' },
        { label: 'Every simulated toggle count equals divisor count', value: togglesMatchDivisors ? 'yes' : 'no' },
        { label: 'Last pass toggled only locker n', value: lastPassTogglesOne ? 'yes' : 'no' },
        { label: 'Net balance sign sum', value: finalChanges },
      ],
      note: `Door k is toggled once per pass i with i | k, that is, once per divisor of k. Divisors pair as (d, k/d); the pairing has a fixed point exactly when k is a square (k = d²), so squares have an odd number of divisors (doors end open) and all other numbers have an even number (doors end closed).`,
    },
    `Open doors: ${openList.join(', ') || 'none'}. They are precisely ${squares.join(', ')} — the perfect squares not exceeding ${n}. Count = ${openList.length} = ⌊√${n}⌋ = ${Math.floor(Math.sqrt(n))}.`,
    true,
  );

  return bookResult(tr, {
    answer: `${openList.length} open doors — lockers ${openList.join(', ')} (the perfect squares ≤ ${n})`,
    answerLabel: 'Number of open lockers',
    summary: `Door k is toggled on pass i exactly when i divides k, so it is toggled τ(k) times. The divisors of k pair as d and k/d, leaving an unpaired divisor only when k = d²; thus τ(k) is odd exactly for perfect squares. The open doors are ${squares.join(', ')} and their number is ⌊√${n}⌋ = ${Math.floor(Math.sqrt(n))}.`,
    checks: [
      check('Open doors are exactly the perfect squares ≤ n', openList.join(', '), matchesSquares),
      check('Number of open doors = ⌊√n⌋', `${openList.length} = ${Math.floor(Math.sqrt(n))}`, openList.length === Math.floor(Math.sqrt(n))),
      check('Simulated toggle count of every door equals its divisor count', togglesMatchDivisors ? 'all match' : 'mismatch', togglesMatchDivisors),
      check('Every square ≤ n is toggled an odd number of times', squares.join(', '), squareParity),
      check('Every non-square ≤ n is toggled an even number of times', `${n - squares.length} non-squares`, nonsquareParity),
      check('Door n toggled on every divisor pass including pass n', `${toggleCount[n - 1]} toggles`, lastPassTogglesOne),
    ],
    metrics: [
      { label: 'Lockers n', value: n },
      { label: 'Open lockers', value: openList.length },
      { label: '⌊√n⌋', value: Math.floor(Math.sqrt(n)) },
      { label: 'Closed lockers', value: actualClosed },
      { label: 'Largest open locker', value: squares[squares.length - 1] ?? '—' },
    ],
    explanation: [
      'Initially every door is closed. Pass i toggles exactly the doors whose number is a multiple of i; equivalently, door k is toggled on pass i iff i divides k.',
      'After all n passes, door k has been toggled once for every positive divisor of k. Since n ≥ k, every divisor i of k is a valid pass number. So the final state of door k depends only on the parity of the divisor count τ(k): odd → open, even → closed.',
      'Divisors come in pairs: if d divides k, then k/d also divides k, and d·(k/d) = k. The two members of a pair are different unless d = k/d, i.e. k = d². Hence every non-square has its divisors completely paired (even count), while a perfect square k = d² has exactly one unpaired divisor, d, giving an odd count.',
      'Therefore the open doors are precisely the perfect squares 1², 2², 3², … not exceeding n. If m = ⌊√n⌋, these are 1², 2², …, m², so there are exactly m = ⌊√n⌋ open doors.',
      'The simulation in the trace performs every toggle of every pass and counts, for each door, how many times it was toggled; the final open set is compared with the independently generated list of squares and the two agree.',
      `For n = ${n}: the open lockers are ${openList.join(', ')}; there are ${openList.length} = ⌊√${n}⌋ of them.`,
      'Complexity of the direct simulation: pass i touches ⌊n/i⌋ doors, so the total number of toggles is n·H_n = Θ(n log n), which is tiny for n ≤ 100.',
    ],
    javaOutput: [
      `  n = ${n}`,
      `  open lockers after simulation: ${openList.join(' ') || '(none)'}`,
      `  perfect squares <= n: ${squares.join(' ')}`,
      `  count = ${openList.length}, floor(sqrt(n)) = ${Math.floor(Math.sqrt(n))}`,
    ].join('\n'),
  });
}

export const p79: PuzzleLogic<P79Draft, P79Input> = {
  defaultDraft: { n: 20 },
  presets: [
    { label: 'Default n = 20 (4 open: 1, 4, 9, 16)', draft: { n: 20 } },
    { label: 'Book-sized n = 100 (10 open)', draft: { n: 100 } },
    { label: 'Small n = 10 (3 open)', draft: { n: 10 } },
    { label: 'n = 25 (5 open)', draft: { n: 25 } },
    { label: 'n = 1 (1 open)', draft: { n: 1 } },
  ],
  parse,
  solve,
};
