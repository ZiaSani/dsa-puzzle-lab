// Book puzzle 70 — Jumping into Pairs I
// n coins in a row; each move jumps one single coin over either two adjacent
// single coins or one previously formed pair, landing on the next single coin
// and forming a new pair. (Empty spaces are ignored, so we store the row as a
// compact list of tokens: singles or pairs.)
//   Impossible for odd n (pairs need an even number of coins) and for n = 2,4,6.
//   n = 8 has the 4-move solution 4→7, 6→2, 1→3, 5→8 (using formed pairs as
//   bridges for the last two moves).
//   For n = 8 + 2k: repeatedly ignore everything already paired and, among the
//   remaining singles, jump the 4th-from-last single over the two singles that
//   follow it onto the last single. This creates one pair and removes two
//   singles; after k such reductions 8 singles remain and the n = 8 solution is
//   applied to them (previously formed pairs at the right are dead tokens and
//   never touched). Total moves n/2, the minimum since every move creates
//   exactly one pair.
import type { PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P70Draft = { n: number };
export type P70Input = { n: number };

type Tok = { single: boolean; value: number; text: string; partner?: number };

function parse(draft: P70Draft): P70Input {
  return { n: reqInt(draft.n, 'number of coins n', 2, 40) };
}

function solvable(n: number): boolean {
  return n >= 8 && n % 2 === 0;
}

function rowView(tokens: Tok[], n: number, moves: number, target: number, active: [number, number] | null, label: string, note: string): ViewSpec {
  const singles = tokens.filter((t) => t.single).length;
  return {
    kind: 'tokens',
    label,
    items: tokens.map((t, i) => ({
      text: t.text,
      tone: t.single ? ('muted' as const) : ('acid' as const),
      sub: t.single ? 'single' : 'pair',
      ring: active !== null && (i === active[0] || i === active[1]),
    })),
    stats: [
      { label: 'Moves', value: `${moves}${target > 0 ? ` / ${target}` : ''}` },
      { label: 'Singles left', value: singles },
      { label: 'Pairs formed', value: tokens.length - singles },
      { label: 'Coins', value: n },
    ],
    note,
  };
}

function solve(input: P70Input) {
  const n = input.n;
  const tr = new BookTrace();
  let tokens: Tok[] = Array.from({ length: n }, (_, i) => ({ single: true, value: i + 1, text: String(i + 1) }));
  const ok = solvable(n);
  const target = ok ? n / 2 : 0;

  tr.push(
    'Coins in a row: 1, 2, …, n',
    rowView(tokens, n, 0, target, null, `${n} single coins`, 'A jump goes over two adjacent single coins or over one previously formed pair, landing on the next single coin and merging with it into a pair. Empty spaces are ignored, so the row is shown compacted.'),
    `There are n = ${n} coins. Each move turns exactly two singles into one pair and never breaks a pair, so at least n/2 moves are needed and n must be even.`,
    true,
  );

  if (!ok) {
    const reason = n % 2 === 1
      ? `n = ${n} is odd; pairs contain two coins, so an odd number of coins can never be partitioned into pairs.`
      : `For n = ${n} (2, 4 or 6) no first move is possible at all: jumping over two coins to the next single needs at least four coins with three consecutive targets, and every possible move for these tiny rows leaves singles that cannot be paired. The book proves n = 2, 4, 6 impossible by checking all first moves; n = 8 is the smallest solvable size.`;
    tr.push(
      `No solution for n = ${n}`,
      {
        kind: 'numbers',
        label: 'No solution',
        items: [
          { value: n, label: 'number of coins', tone: 'amber' },
          { value: n % 2 === 1 ? 'odd count' : 'too few coins', label: 'obstruction' },
          { value: 'none', label: 'solution' },
        ],
        stats: [
          { label: 'n', value: n },
          { label: 'Parity', value: n % 2 === 0 ? 'even' : 'odd' },
          { label: 'Solvable sizes', value: 'even n ≥ 8' },
          { label: 'Solvable?', value: 'no' },
        ],
        note: reason,
      },
      reason,
      true,
    );
    return bookResult(tr, {
      answer: `No solution for n = ${n}`,
      answerLabel: 'Solvability',
      summary: n % 2 === 1
        ? `n = ${n} is odd, but the goal is n/2 pairs (two coins each), so the number of coins must be even.`
        : `n = ${n} is even but smaller than 8. The book checks that n = 2, 4 and 6 admit no first move/move sequence that pairs every coin; n = 8 is the smallest solvable instance.`,
      checks: [
        check('n is outside the solvable set {even n ≥ 8}', `${n} → impossible`, !ok),
        ...(n % 2 === 1
          ? [check('n/2 is not a whole number → no partition into pairs', `${n} ÷ 2 = ${(n / 2).toFixed(1)}`, !Number.isInteger(n / 2))]
          : [check('n < 8: below the smallest solvable size (n = 8)', `${n} < 8`, n < 8)]),
        check('n = 2, 4, 6 are checked and excluded', n % 2 === 1 ? 'odd case' : 'no legal pairing sequence', n % 2 === 1 || [2, 4, 6].includes(n)),
      ],
      metrics: [
        { label: 'Coins n', value: n },
        { label: 'Parity', value: n % 2 === 0 ? 'even' : 'odd' },
        { label: 'Moves possible', value: 0 },
        { label: 'Solvable', value: 'no' },
      ],
      explanation: [
        'Every move turns two single coins into one pair and no move ever splits a pair. To form n/2 pairs, every coin must be paired, so n must be even.',
        'If n is odd, at least one coin would remain single — impossible.',
        'For small even n the geometry rules out any solution. With 2 coins nothing can jump. With 4 coins only the outer coin can jump over the two middle coins onto the last, leaving two adjacent singles that cannot jump. With 6 coins, checking the possible first jumps (positions 1→4, 2→5, 3→6 and their mirrors) leaves either adjacent singles or a gap pattern with no legal continuation. These are exactly the cases n = 2, 4, 6.',
        'n = 8 is the smallest solvable size: 4→7, 6→2, 1→3, 5→8. The last two jumps go over already-formed pairs, which is why allowing jumps over a pair matters.',
        'For every even n ≥ 10 the reduction rule reduces n by 2 at a time until n = 8 is reached; see the positive cases.',
      ],
      javaOutput: [
        `  n = ${n}`,
        n % 2 === 1 ? '  odd number of coins cannot form pairs' : '  n = 2, 4, 6 have no legal complete pairing',
        '  no solution',
      ].join('\n'),
    });
  }

  let moves = 0;
  const log: string[] = [];
  let everyMoveLegal = true;

  const applyJump = (srcValue: number, dstValue: number, titlePrefix: string, detail: string, important = false): void => {
    const si = tokens.findIndex((t) => t.single && t.value === srcValue);
    const di = tokens.findIndex((t) => t.single && t.value === dstValue);
    if (si < 0 || di < 0) {
      everyMoveLegal = false;
      return;
    }
    const lo = Math.min(si, di), hi = Math.max(si, di);
    const mid = tokens.slice(lo + 1, hi);
    const valid = tokens[di].single && ((mid.length === 2 && mid.every((t) => t.single)) || (mid.length === 1 && !mid[0].single));
    if (!valid) everyMoveLegal = false;
    const src = tokens[si];
    const dst = tokens[di];
    const newPair: Tok = { single: false, value: dst.value, text: `${src.value}–${dst.value}`, partner: src.value };
    const next: Tok[] = [];
    tokens.forEach((t, i) => {
      if (i === si) return; // source coin leaves its square
      if (i === di) next.push(newPair);
      else next.push(t);
    });
    tokens = next;
    moves++;
    const dir = di > si ? 'right' : 'left';
    const skipped = mid.length === 2 ? `two singles ${mid.map((t) => t.text).join(' and ')}` : `the pair ${mid[0]?.text}`;
    log.push(`${src.value} onto ${dst.value} (${dir}, over ${skipped})`);
    tr.push(
      `${titlePrefix} Move ${moves}: coin ${src.value} jumps ${dir} onto coin ${dst.value}`,
      rowView(tokens, n, moves, target, [Math.min(si, di), Math.max(si, di) - (si < di ? 1 : 0)], `After move ${moves}`, `Coin ${src.value} jumps ${dir} over ${skipped} and lands on single coin ${dst.value}; they form the pair ${src.value}–${dst.value}.`),
      detail,
      important,
    );
  };

  // Reduction: while more than 8 singles remain, jump the 4th-from-last single
  // over the next two singles onto the last single (all singles come first).
  while (tokens.filter((t) => t.single).length > 8) {
    const singles = tokens.filter((t) => t.single);
    const s = singles.length;
    const src = singles[s - 4];
    const dst = singles[s - 1];
    applyJump(
      src.value,
      dst.value,
      'Reduction:',
      `Among the ${s} remaining singles, the 4th-from-last (coin ${src.value}) jumps right over the two singles after it onto the last single (coin ${dst.value}), forming ${src.value}–${dst.value}. The two paired coins are ignored from now on; ${s - 2} singles remain. This is the book's reduction n → n − 2.`,
    );
  }

  // Base n = 8 solution on the remaining 8 singles (pairs at the right are dead and never touched).
  const rem = tokens.filter((t) => t.single).map((t) => t.value);
  if (rem.length !== 8) everyMoveLegal = false;
  const baseMoves: [number, number][] = [
    [rem[3], rem[6]],
    [rem[5], rem[1]],
    [rem[0], rem[2]],
    [rem[4], rem[7]],
  ];
  // Store the base labels in original indices before any mutation (rem is a copy).
  const baseLabels = rem.slice();
  baseMoves.forEach(([a, b], k) => {
    applyJump(
      a,
      b,
      'Base 8:',
      k < 2
        ? `Base solution for the last 8 singles (${baseLabels.join(', ')}): move ${k + 1} of 4. Coin ${a} jumps over the two singles ${k === 0 ? `${baseLabels[4]} and ${baseLabels[5]}` : `${baseLabels[3]} and ${baseLabels[2]}`} onto coin ${b}.`
        : `Move ${k + 1} of 4: coin ${a} jumps over a previously formed pair and lands on coin ${b}. Jumps over pairs are allowed, which is what makes the 8-coin base case work.`,
      moves + 1 === target,
    );
  });

  const allPaired = tokens.every((t) => !t.single);
  const pairsFormed = tokens.filter((t) => !t.single);
  tr.push(
    `All ${n} coins paired in ${moves} moves`,
    {
      ...rowView(tokens, n, moves, target, null, `${n / 2} pairs formed`, 'No single coins remain; every token is a pair. Each move created exactly one pair, so the total number of moves is n/2, the theoretical minimum.'),
      stats: [
        { label: 'Moves', value: `${moves} / ${target}` },
        { label: 'Pairs formed', value: pairsFormed.length },
        { label: 'Singles left', value: tokens.filter((t) => t.single).length },
        { label: 'Each move creates one pair', value: 'yes' },
      ],
      note: `Pairs: ${pairsFormed.map((t) => t.text).join(', ')}.`,
    },
    `All ${n} coins are now in ${n / 2} pairs. Exactly ${moves} moves were made and every move creates exactly one new pair, so ${n / 2} moves is both achievable and the minimum possible.`,
    true,
  );

  return bookResult(tr, {
    answer: `${target} moves — pair all ${n} coins`,
    answerLabel: 'Minimum number of moves',
    summary: `Every move forms exactly one pair, so at least n/2 = ${target} moves are necessary. For n = ${n}, the reduction repeatedly pairs the 4th-from-last remaining single with the last one (removing 2 singles per move) until 8 singles remain, then applies the base solution 4→7, 6→2, 1→3, 5→8. Total: ${moves} moves.`,
    checks: [
      check('n is even and at least 8', `${n}`, n % 2 === 0 && n >= 8),
      check('Every move is a legal jump over two singles or one pair onto a single', `${moves} moves`, everyMoveLegal && moves === log.length),
      check('Every coin belongs to exactly one pair', `${pairsFormed.length} pairs = ${n} / 2`, allPaired && pairsFormed.length === n / 2),
      check('Moves = n/2 (minimum possible)', `${moves} = ${target}`, moves === target && target === n / 2),
      check('Each move increased the number of pairs by exactly 1', `${pairsFormed.length} pairs after ${moves} moves`, pairsFormed.length === moves),
    ],
    metrics: [
      { label: 'Coins n', value: n },
      { label: 'Pairs formed', value: `${pairsFormed.length} / ${n / 2}` },
      { label: 'Moves (minimum)', value: moves },
      { label: 'Reduction moves', value: target - 4 },
      { label: 'Base n = 8 moves', value: 4 },
    ],
    explanation: [
      'Lower bound: no move breaks a pair, and a move turns exactly two single coins into one pair. Starting with n singles and ending with n/2 pairs therefore takes exactly n/2 moves (each move increases the pair count by 1). Any solution is automatically minimum in the number of moves.',
      'Reduction for even n > 8: ignore everything already paired and look only at the remaining single coins in order. If there are s > 8 singles, take the 4th-from-last single a, the two singles b, c after it, and the last single d. Jump a over b and c onto d (a is a single and b, c are two adjacent singles in the compacted row), forming the pair a–d at the far right.',
      'That move removes two singles (a and d) from the unpaired set. Repeating it leaves 8 singles and a block of dead pairs at the right. Starting from n = 8 + 2k, k reductions are needed to reach 8 singles.',
      'Base case n = 8: with singles s1, s2, …, s8 execute s4→s7, s6→s2, s1→s3, s5→s8. The first two jumps go over two singles each; after s4→s7 and s6→s2, s1 jumps over the pair s2–s6 onto s3, and s5 jumps over the pair s4–s7 onto s8. This is the book’s 4 on 7, 6 on 2, 1 on 3, 5 on 8.',
      'The already-formed dead pairs sit to the right of the last remaining single; no base move needs to jump over or land beyond them, so the base solution works unchanged with the pairs present.',
      'Total moves: k reduction moves + 4 base moves = (n − 8)/2 + 4 = n/2. Each reduction forms one pair and removes 2 singles, so s → s − 2; the parity of the number of singles stays even and the process never gets stuck while s > 8.',
      'Impossible cases: odd n (cannot partition into pairs), and n = 2, 4, 6 (checked directly: no complete pairing exists). n = 8 is the smallest solvable size.',
      `For n = ${n}: ${target - 4} reduction move${target - 4 === 1 ? '' : 's'} + 4 base moves = ${moves} moves, producing ${pairsFormed.map((t) => t.text).join(', ')}.`,
    ],
    javaOutput: [
      `  n = ${n}`,
      ...log.map((l, i) => `  move ${i + 1}: ${l}`),
      `  pairs formed = ${pairsFormed.length}, moves = ${moves} (minimum n/2 = ${n / 2})`,
    ].join('\n'),
  });
}

export const p70: PuzzleLogic<P70Draft, P70Input> = {
  defaultDraft: { n: 8 },
  presets: [
    { label: 'Base case (n = 8 → 4 moves)', draft: { n: 8 } },
    { label: 'Reduction once (n = 10 → 5 moves)', draft: { n: 10 } },
    { label: 'Reduction twice (n = 12 → 6 moves)', draft: { n: 12 } },
    { label: 'Larger row (n = 20 → 10 moves)', draft: { n: 20 } },
    { label: 'Impossible (n = 6)', draft: { n: 6 } },
    { label: 'Impossible odd (n = 9)', draft: { n: 9 } },
  ],
  parse,
  solve,
};
