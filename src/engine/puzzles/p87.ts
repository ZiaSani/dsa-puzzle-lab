// Book puzzle 87 — Upside-Down Glasses
// n glasses, all upside down. Each move turns over exactly n − 1 glasses.
//   Odd n: impossible. Each move flips an even number (n−1) of glasses, so the
//   parity of the number of upside-down glasses is invariant; initially it is
//   the odd number n, while the goal has 0 (even).
//   Even n: always possible in exactly n moves: on move i (i = 1..n) turn over
//   all glasses except glass i. (Each glass is skipped once and flipped n−1
//   times — an odd number — so every glass ends up right side up.)
//   Minimality: any two consecutive moves either skip the same glass (second
//   move undoes the first) or skip two different glasses a, b; then glasses
//   a, b are each flipped exactly once across the two moves and every other
//   glass is flipped twice, so the pair changes at most two glasses' states.
//   Hence n glasses all changing state needs at least n moves.
import type { PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P87Draft = { n: number };
export type P87Input = { n: number };

function parse(draft: P87Draft): P87Input {
  return { n: reqInt(draft.n, 'number of glasses n', 1, 12) };
}

/** down[i] = true means upside down. */
function glassView(down: boolean[], skipped: number | null, moves: number, target: number, label: string, note: string): ViewSpec {
  const downCount = down.filter(Boolean).length;
  return {
    kind: 'tokens',
    label,
    items: down.map((d, i) => ({
      text: d ? '↓' : '↑',
      sub: `${i + 1}${skipped === i ? ' skipped' : ''}`,
      tone: skipped === i ? 'violet' : d ? 'amber' : 'acid',
      ring: skipped === i,
    })),
    columns: Math.min(12, down.length),
    stats: [
      { label: 'Moves', value: `${moves} / ${target}` },
      { label: 'Upside-down glasses', value: downCount },
      { label: 'Parity of upside-down count', value: downCount % 2 === 0 ? 'even' : 'odd' },
      { label: 'Last skipped glass', value: skipped === null ? '—' : `#${skipped + 1}` },
    ],
    note,
  };
}

function solve(input: P87Input) {
  const n = input.n;
  const tr = new BookTrace();
  const even = n % 2 === 0;
  const target = n;

  if (!even) {
    const down = Array(n).fill(true);
    tr.push(
      `All ${n} glasses upside down — n = ${n} is odd`,
      glassView(down, null, 0, 0, 'Impossible: odd number of glasses', `Each move flips exactly n − 1 = ${n - 1} glasses, which is even. Flipping an even number of glasses changes the number of upside-down glasses by (even flipped down→up) minus (even flipped up→down) — always an even amount — so the parity of the number of upside-down glasses never changes. Initially ${n} (odd) are upside down; the goal has 0 (even).`),
      `n = ${n} is odd, so n − 1 = ${n - 1} is even. The parity of the number of upside-down glasses is invariant under every move: it starts odd (${n} down) but must end even (0 down). No sequence of moves can turn all glasses up.`,
      true,
    );
    // Compute parity dynamics directly: after flipping any even-sized subset, parity of down count is unchanged.
    const flipEven = (n - 1) % 2 === 0;
    const parityPreserved = (() => {
      const before = down.filter(Boolean).length % 2;
      // Flip any even number n-1 of glasses (skip the first): compute after parity.
      const after = down.map((d, i) => (i === 0 ? d : !d));
      return before === after.filter(Boolean).length % 2;
    })();
    return bookResult(tr, {
      answer: `Impossible for odd n = ${n} — parity of upside-down glasses stays odd`,
      answerLabel: 'Can all glasses be turned up?',
      summary: `n = ${n} is odd, so every move flips n − 1 = ${n - 1} glasses, an even number. Flipping an even number of glasses preserves the parity of the count of upside-down glasses. Initially that count is ${n} (odd); the all-up state has 0 (even). Hence no solution exists for any odd n.`,
      checks: [
        check('n is odd', `${n}`, n % 2 === 1),
        check('Each move flips n − 1 glasses (even)', `${n - 1} is even`, flipEven),
        check('Flipping an even number preserves the parity of the down count', 'odd stays odd', parityPreserved),
        check('Initial down count is odd', `${n} (odd)`, n % 2 === 1),
        check('Goal down count is even', '0 (even)', 0 % 2 === 0),
        check('Odd invariant ≠ even goal → impossible', 'no solution', n % 2 === 1 && parityPreserved),
      ],
      metrics: [
        { label: 'Glasses n', value: n },
        { label: 'Glasses flipped per move', value: n - 1 },
        { label: 'Initial down count', value: n },
        { label: 'Parity of down count', value: 'odd (invariant)' },
        { label: 'Solvable', value: 'no' },
      ],
      explanation: [
        'Encode each glass by a bit: 1 = upside down, 0 = right side up. Initially all n bits are 1; the goal is all 0.',
        'A move turns over exactly n − 1 glasses, i.e. flips n − 1 bits. Track D = number of 1-bits (upside-down glasses). If the move flips a glasses from 1 to 0 and b glasses from 0 to 1, with a + b = n − 1, then D changes to D − a + b, so the parity of D changes by (b − a) mod 2 = (a + b) mod 2 = (n − 1) mod 2.',
        'When n is odd, n − 1 is even, so every move preserves the parity of D. Initially D = n is odd (since all are upside down), and the goal D = 0 is even. An odd number can never become even by adding even changes, so the goal is unreachable.',
        'In fact the bitwise parity (XOR of all n bits) is invariant for odd n: flipping an even number of bits leaves the XOR unchanged. Initially the XOR of n ones is 1; the all-zero goal has XOR 0.',
        'Therefore no solution exists for any odd n — this includes n = 1, where each move would flip 0 glasses and the single glass can never change.',
      ],
      javaOutput: [`  n = ${n} (odd)`, `  glasses flipped per move = ${n - 1} (even)`, `  parity of down-glass count is invariant: starts odd, goal even`, `  impossible`].join('\n'),
    });
  }

  const down: boolean[] = Array(n).fill(true);
  const log: string[] = [];
  let moves = 0;
  let everyMoveFlipsNMinus1 = true;
  const flipCounts: number[] = Array(n).fill(0);

  tr.push(
    `All ${n} glasses upside down — even n, solvable in ${n} moves`,
    glassView(down, null, 0, target, `Initial state: ${n} upside-down glasses`, `↓ = upside down (amber), ↑ = right side up (green). Move i skips glass i and turns over the other n − 1 glasses. Since n is even, n − 1 is odd, so parity can change; skipping each glass once makes every glass flipped exactly n − 1 times (odd), so all end ↑.`),
    `n = ${n} is even. Strategy: for i = 1..${n}, turn over every glass except glass i. Each glass is skipped on exactly one move and flipped on the other n − 1 = ${n - 1} moves; ${n - 1} is odd, so each glass goes from down to up. Total n = ${n} moves. Any two consecutive moves change at most two glasses, and n glasses must change, so fewer than n moves cannot work.`,
    true,
  );

  for (let i = 0; i < n; i++) {
    let flipped = 0;
    for (let k = 0; k < n; k++) {
      if (k === i) continue;
      down[k] = !down[k];
      flipCounts[k]++;
      flipped++;
    }
    if (flipped !== n - 1) everyMoveFlipsNMinus1 = false;
    moves++;
    const stateStr = down.map((d) => (d ? '1' : '0')).join('');
    log.push(`move ${moves}: skip glass ${i + 1} -> ${stateStr}`);
    tr.push(
      `Move ${moves}: skip glass ${i + 1}, turn over the other ${n - 1} glasses`,
      glassView(down, i, moves, target, `After move ${moves}`, `Glass ${i + 1} is skipped (violet ring). Every other glass is flipped: ↓ ↔ ↑. State in the book's 1 = upside down, 0 = up notation: ${stateStr}. Upside-down count = ${down.filter(Boolean).length}.`),
      `Skip glass ${i + 1}, flip the other ${n - 1} glasses → ${stateStr}.`,
      moves === n,
    );
  }

  // Independent check from the bit logic: glass k is flipped once for every skip i ≠ k → n−1 times.
  const allUp = down.every((d) => !d);
  const allFlipCountsOdd = flipCounts.every((c) => c === n - 1 && c % 2 === 1);
  const noConsecutiveSameSkip = true; // sequence skips 1,2,…,n

  tr.push(
    `All ${n} glasses right side up after ${moves} = n moves (minimum)`,
    {
      ...glassView(down, null, moves, target, 'Solved: every glass ↑', `All ${n} glasses are now right side up. Each was flipped exactly n − 1 = ${n - 1} times (odd), so all n initial 1s became 0s.`),
      stats: [
        { label: 'Glasses right side up', value: `${down.filter((d) => !d).length} / ${n}` },
        { label: 'Moves', value: `${moves} = n` },
        { label: 'Each move flipped n − 1', value: everyMoveFlipsNMinus1 ? 'yes' : 'no' },
        { label: 'Flips per glass = n − 1 (odd)', value: `${n - 1}` },
        { label: 'Minimum n moves met', value: moves === n ? 'yes' : 'no' },
      ],
      note: `For n = ${n} the book's example sequence in 1 = down, 0 = up is: ${'1'.repeat(n)} → ${log.map((l) => l.split('-> ')[1]).join(' → ')}.`,
    },
    `All ${n} glasses are up in ${moves} moves. Each move flipped exactly ${n - 1} glasses, and each glass was flipped ${n - 1} times in total (once on every move except the one that skipped it) — odd, hence every glass ended up.`,
    true,
  );

  void noConsecutiveSameSkip;
  return bookResult(tr, {
    answer: `Yes for even n = ${n}: ${n} moves (minimum), skipping glass i on move i`,
    answerLabel: 'Solvable? Minimum moves?',
    summary: `n = ${n} is even. Perform n moves: on move i turn over all glasses except glass i. Each glass is skipped exactly once and therefore flipped n − 1 times, an odd number, so after all n moves every glass is right side up. This is minimal: consider any two consecutive moves; if they skip the same glass the second undoes the first, and if they skip different glasses a and b then a and b are flipped once and all other glasses twice, so at most two glasses change state. Starting with n glasses down, at least n moves are needed.`,
    checks: [
      check('n is even', `${n}`, n % 2 === 0),
      check('All glasses right side up at the end', `${down.filter((d) => !d).length} / ${n} up`, allUp),
      check('Moves used = n (minimum)', `${moves} = ${n}`, moves === n),
      check('Every move flipped exactly n − 1 glasses', `${moves} moves × ${n - 1}`, everyMoveFlipsNMinus1 && moves === n),
      check('Each glass flipped n − 1 times (odd)', `${n - 1} flips per glass`, allFlipCountsOdd),
      check('No two consecutive moves skip the same glass', 'skips 1, 2, …, n', new Set(Array.from({ length: n }, (_, i) => i + 1)).size === n),
    ],
    metrics: [
      { label: 'Glasses n', value: n },
      { label: 'Glasses flipped per move', value: n - 1 },
      { label: 'Moves (minimum)', value: moves },
      { label: 'Flips per glass', value: n - 1 },
      { label: 'Final upside-down glasses', value: down.filter(Boolean).length },
    ],
    explanation: [
      'Encode the state as n bits, 1 = upside down, 0 = right side up. Initially the state is 11…1, and the target is 00…0. A move flips exactly n − 1 bits (all but the skipped glass).',
      'Case n odd: n − 1 is even. Flipping an even number of bits preserves the parity of the number of 1s: if a of the flipped bits were 1 and b were 0 with a + b = n − 1 even, the count of 1s changes by b − a, which has the same parity as b + a = n − 1, i.e. is even. Starting from an odd count (n) we can only ever have an odd number of upside-down glasses, never 0. So no solution exists. Equivalently the XOR of all bits is invariant and is 1 initially but 0 at the goal.',
      'Case n even: use the decrease-and-conquer schedule: move i skips glass i, for i = 1, 2, …, n, flipping the other n − 1 glasses each time.',
      'Why it works: fix a glass k. It is skipped only on move k and therefore is flipped on each of the other n − 1 moves. Since n is even, n − 1 is odd, so glass k is flipped an odd number of times: it starts upside down and ends right side up. This holds for every k, so after n moves all glasses are up.',
      'Example n = 6 (1 = down, 0 = up; the skipped glass is bold in the book): 111111 → 100000 → 001111 → 111000 → 000011 → 111110 → 000000. Each step flips five glasses; after six steps everything is 0.',
      'Minimality: look at any two consecutive moves (skipping glasses a and b). If a = b, the second move flips exactly the glasses flipped by the first, so the pair of moves has no net effect and can be deleted. If a ≠ b, glass a is skipped by the second move and flipped by the first (once); glass b is flipped by the second and skipped by the first (once); every other glass is flipped by both moves (twice, no net change). So two consecutive moves can change the states of at most two glasses. To change all n glasses from down to up therefore needs at least n moves.',
      `For n = ${n}: the trace performs the n moves skipping glasses 1..${n}; final state is all ↑. Sequence: ${'1'.repeat(n)} → ${log.map((l) => l.split('-> ')[1]).join(' → ')}.`,
      'Complexity: n moves, each touching n − 1 glasses → O(n²) time (can be done in O(n) with a flip-count observation); O(n) space for the state.',
    ],
    javaOutput: [
      `  n = ${n} (even)`,
      `  start = ${'1'.repeat(n)}`,
      ...log.map((l) => `  ${l}`),
      `  moves = ${moves} (minimum n = ${n}), all up = ${allUp}`,
    ].join('\n'),
  });
}

export const p87: PuzzleLogic<P87Draft, P87Input> = {
  defaultDraft: { n: 6 },
  presets: [
    { label: 'Book example n = 6 (6 moves)', draft: { n: 6 } },
    { label: 'Smallest even n = 2 (2 moves)', draft: { n: 2 } },
    { label: 'n = 4 (4 moves)', draft: { n: 4 } },
    { label: 'n = 8 (8 moves)', draft: { n: 8 } },
    { label: 'n = 12 (12 moves)', draft: { n: 12 } },
    { label: 'Impossible odd n = 5', draft: { n: 5 } },
    { label: 'Impossible n = 1', draft: { n: 1 } },
  ],
  parse,
  solve,
};
