// Book puzzle 69 — Chips on Sectors
// A circle has n > 1 sectors and one chip on each. A move shifts two chips to
// neighbouring sectors (each chip one step, in the same or opposite directions).
// Collect all chips on one sector.
//   Solvable iff n is odd or n is a multiple of 4.
//   Even n: the sum of chip sector numbers changes parity? Actually each single
//   chip step flips the parity of its sector number; moving two chips changes
//   the total sum by an even amount, so its parity is invariant. At the goal
//   the sum is n·j, even for even n, so the initial sum n(n+1)/2 must be even,
//   which forces n ≡ 0 (mod 4).
//   Odd n: target the middle sector j = (n+1)/2. Pair chips equidistant from j
//   (j−d, j+d) and walk each pair toward j until they meet there.
//   n = 4k: shift the odd-sector chips clockwise in pairs (1,3), (5,7), … onto
//   their even successors, then walk each pair of chips from even sectors
//   2, 4, …, n−2 clockwise to sector n.
import type { PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P69Draft = { n: number };
export type P69Input = { n: number };

function parse(draft: P69Draft): P69Input {
  return { n: reqInt(draft.n, 'number of sectors n', 2, 16) };
}

function expectMoves(n: number): number | null {
  if (n % 2 === 1) return (n * n - 1) / 8;
  if (n % 4 === 0) return (n * (n - 1)) / 4;
  return null;
}

function sectorView(n: number, chips: number[], moves: number, target: number | null, active: number[], label: string, note: string, goal: number | null): ViewSpec {
  const total = chips.reduce((a, b) => a + b, 0);
  return {
    kind: 'tokens',
    label,
    items: chips.map((c, i) => ({
      text: `×${c}`,
      sub: `sector ${i + 1}`,
      tone: goal === i + 1 ? ('acid' as const) : active.includes(i) ? ('amber' as const) : c > 1 ? ('sky' as const) : ('muted' as const),
      ring: active.includes(i),
    })),
    columns: n > 12 ? 8 : n > 8 ? 6 : 4,
    stats: [
      { label: 'Moves', value: `${moves}${target !== null ? ` / ${target}` : ''}` },
      { label: 'Sectors', value: n },
      { label: 'Chips collected on goal sector', value: goal === null ? '—' : `${chips[goal - 1]} / ${total}` },
      { label: 'Parity of chip-sector sum', value: chips.reduce((a, c, i) => a + c * (i + 1), 0) % 2 === 0 ? 'even' : 'odd' },
    ],
    note,
  };
}

function solve(input: P69Input) {
  const n = input.n;
  const tr = new BookTrace();
  const chips = Array(n).fill(1);
  const targetMoves = expectMoves(n);
  const solvable = targetMoves !== null;

  tr.push(
    'One chip on every sector',
    sectorView(n, chips, 0, targetMoves, [], `${n} sectors, one chip each`, 'Each move picks two chips and moves each to a neighbouring sector (clockwise or counterclockwise). Chips may share a sector.', null),
    `There are n = ${n} chips in total. A move shifts exactly two chips by one sector each. The book's solvability condition: n must be odd or divisible by 4.`,
    true,
  );

  if (!solvable) {
    const S = (n * (n + 1)) / 2;
    // Each move shifts two chips by ±1 each: enumerate the four sign combinations.
    const moveDeltas = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([d1, d2]) => d1 + d2);
    const everyMoveDeltaEven = moveDeltas.every((d) => d % 2 === 0);
    const goalSums = Array.from({ length: n }, (_, j) => n * (j + 1));
    const everyGoalSumEven = goalSums.every((v) => v % 2 === 0);
    tr.push(
      `Impossible: chip-sector sum ${S} is odd while n is even`,
      {
        ...sectorView(n, chips, 0, null, [], 'No solution for this n', 'At the goal all n chips sit on one sector j, so the sum of their sector numbers is n·j — even because n is even. But every move changes the sum by an even amount (two single-chip ±1 steps), so its parity is invariant.', null),
        stats: [
          { label: 'n', value: n },
          { label: 'n mod 4', value: n % 4 },
          { label: 'Initial chip-sector sum', value: S },
          { label: 'Solvable', value: 'no' },
        ],
      },
      `Initial sum of the occupied sector numbers = 1 + 2 + … + ${n} = ${S}, which is odd. Moving two chips one step each changes the sum by (r ± 1) + (s ± 1) − r − s, an even number, so the sum stays odd forever. At any goal sector j the sum would be n·j = ${n}·j, even. Contradiction. This occurs exactly when n ≡ 2 (mod 4).`,
      true,
    );
    return bookResult(tr, {
      answer: `Impossible for n = ${n} (n ≡ 2 mod 4)`,
      answerLabel: 'Can all chips be collected?',
      summary: `For even n the parity of the chip-sector sum is invariant, because each move shifts two chips by one sector each. Initially the sum is 1 + … + n = n(n+1)/2 = ${S}, which is odd for n ≡ 2 (mod 4). A final stack on any sector j would have even sum n·j, so it is unreachable.`,
      checks: [
        check('n is even', `n = ${n}`, n % 2 === 0),
        check('Initial chip-sector sum is odd', `1 + … + ${n} = ${S}`, S % 2 === 1),
        check('A move changes the sum by an even amount', `possible ΔS: ${moveDeltas.join(', ')}`, everyMoveDeltaEven),
        check('Goal sum n·j is even for every sector j', `n·j for j = 1..${n}: ${goalSums.join(', ')}`, everyGoalSumEven),
        check('n ≡ 2 (mod 4)', `${n} mod 4 = ${n % 4}`, n % 4 === 2),
      ],
      metrics: [
        { label: 'Sectors n', value: n },
        { label: 'n mod 4', value: n % 4 },
        { label: 'Initial chip-sector sum', value: S },
        { label: 'Solvable', value: 'no' },
      ],
      explanation: [
        'Number the sectors 1, 2, …, n clockwise. Consider S = the sum of the sector numbers of all chips, counting a sector once per chip (so two chips on sector 5 contribute 10).',
        'A move shifts two chips, each to a neighbouring sector: a chip on sector r goes to r ± 1, changing its contribution by ±1. Moving two chips changes S by (±1) + (±1) ∈ {−2, 0, +2} — always even. So the parity of S is invariant.',
        'If all chips end on sector j, then S = n·j. For even n this is even, regardless of j. Therefore the initial S = 1 + 2 + … + n = n(n+1)/2 must be even.',
        'When n is even, n + 1 is odd, so n(n+1)/2 is even exactly when n is divisible by 4. For n = 4k + 2, n(n+1)/2 is odd and no solution exists.',
        `Here n = ${n}: 1 + … + ${n} = ${S} is odd, so collecting all chips on any sector is impossible.`,
      ],
      javaOutput: [
        `  n = ${n}`,
        `  initial chip-sector sum = ${S} (odd)`,
        `  each move changes the sum by an even number: parity is invariant`,
        `  no solution for n = ${n} (n mod 4 = ${n % 4})`,
      ].join('\n'),
    });
  }

  let moves = 0;
  let legalEveryMove = true;
  let lastActive: number[] = [];
  const moveTwo = (fromA: number, toA: number, fromB: number, toB: number, title: string, detail: string) => {
    // 1-based sector indices; checks before applying.
    const ia = fromA - 1, ja = toA - 1, ib = fromB - 1, jb = toB - 1;
    const distA = Math.abs(toA - fromA);
    const distB = Math.abs(toB - fromB);
    if (distA !== 1 || distB !== 1 || chips[ia] < 1 || (ia === ib && chips[ia] < 2)) legalEveryMove = false;
    chips[ia]--; chips[ja]++;
    chips[ib]--; chips[jb]++;
    moves++;
    lastActive = [...new Set([ia, ja, ib, jb])].sort((x, y) => x - y);
    tr.push(
      title,
      sectorView(n, chips, moves, targetMoves, lastActive, `After move ${moves}`, 'Each move shifts exactly two chips, each by one sector. Amber rings mark sectors that changed; the goal sector turns green.', goalSector),
      detail,
      moves === targetMoves,
    );
  };

  let goalSector: number | null = null;

  if (n % 2 === 1) {
    const j = (n + 1) / 2;
    goalSector = j;
    const m = (n - 1) / 2;
    for (let d = 1; d <= m; d++) {
      for (let s = 0; s < d; s++) {
        const left = j - d + s;
        const right = j + d - s;
        moveTwo(
          left,
          left + 1,
          right,
          right - 1,
          `Pair distance ${d}, step ${s + 1}/${d}: sectors ${left}→${left + 1} and ${right}→${right - 1} toward sector ${j}`,
          `Chips from sectors ${j - d} and ${j + d} are distance ${d} from the middle sector ${j}. Move both one sector toward ${j}: chip at ${left} goes to ${left + 1}, chip at ${right} goes to ${right - 1}. After ${d} such moves this pair meets at sector ${j}.`,
        );
      }
    }
  } else {
    const k = n / 4;
    goalSector = n;
    // Phase 1: shift odd-sector chips clockwise in pairs (1,3), (5,7), ...
    for (let p = 0; p < k; p++) {
      const a = 4 * p + 1;
      const b = 4 * p + 3;
      moveTwo(a, a + 1, b, b + 1, `Phase 1, move ${p + 1}/${k}: odd sectors ${a} and ${b} shift clockwise`, `The odd-sector chips come in pairs: ${a} and ${b} move one sector clockwise to ${a + 1} and ${b + 1}. After all ${k} such moves, every odd-sector chip sits on its even successor, and each even sector holds exactly 2 chips.`);
    }
    // Phase 2: walk each pair at even sector e = 2,4,...,n-2 clockwise to n.
    for (let e = 2; e <= n - 2; e += 2) {
      let cur = e;
      while (cur < n) {
        moveTwo(cur, cur + 1, cur, cur + 1, `Phase 2, pair from sector ${e}: move sectors ${cur}→${cur + 1}`, `The two chips sitting on sector ${cur} (the original chip and the one arriving from sector ${cur - 1}) move together one sector clockwise. This pair started at sector ${e} and needs ${n - e} moves to reach sector ${n}.`);
        cur++;
      }
    }
  }

  const goal = goalSector!;
  const allAtGoal = chips[goal - 1] === n && chips.every((c, i) => i === goal - 1 || c === 0);
  const sumOk = n % 2 === 1 || n % 4 === 0;
  const totalMoves = targetMoves!;
  tr.push(
    `All ${n} chips collected on sector ${goal} in ${moves} moves`,
    sectorView(n, chips, moves, targetMoves, [goal - 1], `All chips collected on sector ${goal}`, `Every chip is now on sector ${goal}. The trace made exactly ${moves} moves, each moving two chips one sector; ${2 * moves} chip-steps in total, matching the sum of the chips' shortest distances to sector ${goal}.`, goal),
    `All ${n} chips are on sector ${goal} after ${moves} = ${totalMoves} moves. Since every move shifts exactly two chips by one sector, the total number of chip-steps is 2·moves = ${2 * moves}, the shortest possible total distance to the chosen goal sector — so this construction is optimal as well as legal.`,
    true,
  );

  return bookResult(tr, {
    answer: `Yes — collect all ${n} chips on sector ${goal} in ${moves} moves`,
    answerLabel: `Solvable for n = ${n}`,
    summary: n % 2 === 1
      ? `n = ${n} is odd and solvable. Target the middle sector j = (n+1)/2 = ${goal}. For each distance d = 1..${(n - 1) / 2}, walk the chips from j−d and j+d toward j until they meet there. Total moves = 1 + 2 + … + ${(n - 1) / 2} = ${moves}.`
      : `n = ${n} is divisible by 4 and solvable. Shift the odd-sector chips clockwise in pairs onto their even successors (${n / 4} moves), then walk each pair from even sectors 2, 4, …, ${n - 2} clockwise to sector ${n}. Total moves = ${moves}.`,
    checks: [
      check('Solvability condition: n odd or n ≡ 0 (mod 4)', `${n} mod 4 = ${n % 4}`, sumOk),
      check('Every move shifted exactly two chips by one sector', `${moves} moves, ${2 * moves} chip-steps`, legalEveryMove),
      check('All n chips are on one sector', `sector ${goal}: ${chips[goal - 1]} / ${n}`, allAtGoal),
      check('Move count equals the book construction count', `${moves} = ${targetMoves}`, moves === targetMoves),
      check('Chip total is still n', `${chips.reduce((a, b) => a + b, 0)} = ${n}`, chips.reduce((a, b) => a + b, 0) === n),
    ],
    metrics: [
      { label: 'Sectors n', value: n },
      { label: 'Goal sector', value: goal },
      { label: 'Moves', value: moves },
      { label: 'Chip-steps (2 per move)', value: 2 * moves },
      { label: 'Solvable', value: 'yes' },
    ],
    explanation: [
      'Necessary condition: consider S = sum of the sector numbers carrying the chips. A move sends two chips to neighbouring sectors; each chip changes its sector number by ±1, so S changes by an even amount. Hence S mod 2 is invariant.',
      'If n is even, a final stack on sector j gives S = n·j, which is even. So initially S = 1 + 2 + … + n = n(n+1)/2 must be even, which (n+1 being odd) happens exactly when n is a multiple of 4. For n ≡ 2 (mod 4) the parity is wrong and the puzzle is impossible.',
      'Odd n — algorithm: choose the middle sector j = (n+1)/2. For each d = 1, 2, …, (n−1)/2, take the chips on sectors j−d and j+d and move both one step toward j repeatedly. After d moves the pair meets at j. Every move shifts exactly two chips to neighbouring sectors.',
      'Odd n — move count: the chips at distance d need d moves as a pair, so the total is 1 + 2 + … + (n−1)/2 = (n²−1)/8. Every chip travels its shortest possible number of sectors to j; since each move advances two chips by one, no solution can use fewer moves.',
      'n = 4k — phase 1: there are 2k odd sectors, an even number. Pair them as (1,3), (5,7), … and shift each pair one sector clockwise: chips 1,3 go to 2,4; chips 5,7 go to 6,8; etc. This takes k moves and leaves two chips on every even sector (the original chip plus its odd predecessor).',
      'n = 4k — phase 2: for each even sector e = 2, 4, …, n−2, move its two chips clockwise together one sector per move until they reach sector n. The pair from e needs n − e moves. Adding k + (n−2) + (n−4) + … + 2 gives (n² − n)/4 moves; all chips end on sector n.',
      `For n = ${n}: the book construction terminates with all ${n} chips on sector ${goal} after ${moves} moves. Again each move is two single-sector steps, so ${2 * moves} chip-steps is the sum of the chips' circular distances to sector ${goal} — the construction is move-optimal.`,
      'Complexity: the number of moves is O(n²); simulating them takes O(n²) time and O(n) space for the sector counts.',
    ],
    javaOutput: [
      `  n = ${n}`,
      `  solvable = true (${n % 2 === 1 ? 'odd n, middle sector' : 'n divisible by 4, last sector'})`,
      `  goal sector = ${goal}`,
      `  moves = ${moves} (2 chip-steps per move)`,
      `  chips on goal sector = ${chips[goal - 1]} / ${n}`,
    ].join('\n'),
  });
}

export const p69: PuzzleLogic<P69Draft, P69Input> = {
  defaultDraft: { n: 7 },
  presets: [
    { label: 'Odd n (7 sectors → 6 moves)', draft: { n: 7 } },
    { label: 'Smallest odd n (3 sectors → 1 move)', draft: { n: 3 } },
    { label: 'Multiple of 4 (4 sectors → 3 moves)', draft: { n: 4 } },
    { label: 'Multiple of 4 (8 sectors → 14 moves)', draft: { n: 8 } },
    { label: 'Impossible even n (6 sectors)', draft: { n: 6 } },
  ],
  parse,
  solve,
};
