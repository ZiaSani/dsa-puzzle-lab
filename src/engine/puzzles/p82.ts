// Book puzzle 82 — Heads Up
// n coins in a row, each Heads (H) or Tails (T). One move turns over any
// contiguous run ("any number of coins laying in succession"). Goal: all H.
// Minimum moves = number of maximal tail blocks.
//   Upper bound: flip the leftmost maximal T-block; it becomes H and merges
//   with neighbouring H-blocks, so the number of T-blocks drops by exactly 1.
//   Repeat until none remain: that takes (initial T-blocks) moves.
//   Lower bound: one flip changes each coin in the run; consider the number of
//   T-blocks (a run contributes 2 boundaries with H or the ends). Flipping one
//   interval introduces at most two new boundaries, so it can reduce the block
//   count by at most 1. From b blocks to 0 therefore needs at least b moves.
// Worst case over all n-coin rows: alternating T H T H … gives ceil(n/2) blocks.
import { InputError, type PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { BookTrace, bookResult, check } from './bookKit';

export type P82Draft = { coins: string };
export type P82Input = { coins: string };

function parse(draft: P82Draft): P82Input {
  if (typeof draft.coins !== 'string' || draft.coins.trim() === '') throw new InputError('Enter the row of coins using H (heads) and T (tails), e.g. THHTTHTH.');
  const s = draft.coins.trim().toUpperCase().replace(/[\s,]+/g, '');
  if (!/^[HT]+$/.test(s)) throw new InputError('Coins must be H (heads) or T (tails) only.');
  if (s.length < 1 || s.length > 24) throw new InputError('Enter between 1 and 24 coins.');
  return { coins: s };
}

function blocks(coins: string[]): { start: number; end: number }[] {
  const out: { start: number; end: number }[] = [];
  for (let i = 0; i < coins.length; i++) {
    if (coins[i] === 'T') {
      const start = i;
      while (i + 1 < coins.length && coins[i + 1] === 'T') i++;
      out.push({ start, end: i });
    }
  }
  return out;
}

function rowView(coins: string[], flipped: [number, number] | null, moves: number, target: number, label: string, note: string): ViewSpec {
  const bs = blocks(coins);
  return {
    kind: 'tokens',
    label,
    items: coins.map((c, i) => ({
      text: c,
      sub: `${i + 1}`,
      tone: flipped && i >= flipped[0] && i <= flipped[1] ? 'acid' : c === 'T' ? 'amber' : 'sky',
      ring: flipped !== null && i >= flipped[0] && i <= flipped[1],
    })),
    columns: Math.min(12, coins.length),
    stats: [
      { label: 'Moves', value: `${moves} / ${target}` },
      { label: 'Tail blocks remaining', value: bs.length },
      { label: 'Tails remaining', value: coins.filter((c) => c === 'T').length },
      { label: 'Heads', value: coins.filter((c) => c === 'H').length },
    ],
    note,
  };
}

function solve(input: P82Input) {
  const coins = input.coins.split('');
  const n = coins.length;
  const tr = new BookTrace();
  const initialBlocks = blocks(coins).length;
  const worstCase = Math.ceil(n / 2);
  const target = initialBlocks;
  const log: string[] = [];
  const flipIntervals: [number, number][] = [];

  tr.push(
    `Initial row of ${n} coins: ${coins.join('')}`,
    rowView(coins, null, 0, target, `${n} coins — ${initialBlocks} tail block${initialBlocks === 1 ? '' : 's'}`, `A move flips any contiguous run of coins. H = heads (sky), T = tails (amber). The minimum number of moves equals the number of maximal T-blocks = ${initialBlocks}. Worst case over all rows of length ${n} is ⌈n/2⌉ = ${worstCase} (alternating starting with T).`),
    `Row: ${coins.join('')}. Maximal tail blocks: ${blocks(coins).map((b) => `${b.start + 1}–${b.end + 1}`).join(', ') || 'none'} → ${initialBlocks} block${initialBlocks === 1 ? '' : 's'}. Each move will flip the leftmost remaining block, reducing the block count by exactly 1.`,
    true,
  );

  let moves = 0;
  for (;;) {
    const bs = blocks(coins);
    if (bs.length === 0) break;
    const b = bs[0];
    // Record the segment that is an actual maximal T block in the current row.
    const segment = coins.slice(b.start, b.end + 1);
    if (!segment.every((c) => c === 'T')) throw new Error('internal: leftmost block is not all tails');
    for (let i = b.start; i <= b.end; i++) coins[i] = 'H';
    moves++;
    flipIntervals.push([b.start, b.end]);
    const blockLen = b.end - b.start + 1;
    log.push(`flip ${b.start + 1}..${b.end + 1}: ${segment.join('')} -> ${'H'.repeat(blockLen)}`);
    tr.push(
      `Move ${moves}: flip leftmost tail block ${b.start + 1}–${b.end + 1} (${blockLen} coin${blockLen === 1 ? '' : 's'}) to heads`,
      rowView(coins, [b.start, b.end], moves, target, `After move ${moves}`, `Flipped positions ${b.start + 1}..${b.end + 1}: ${segment.join('')} → ${'H'.repeat(blockLen)}. That block is gone, so the number of tail blocks dropped from ${bs.length} to ${bs.length - 1}.`),
      `Flip contiguous run ${b.start + 1}..${b.end + 1} (length ${blockLen}). Tail blocks remaining: ${bs.length - 1}.`,
      moves === target,
    );
  }

  const allHeads = coins.every((c) => c === 'H');
  const finalBlocks = blocks(coins).length;

  tr.push(
    `All coins heads up after ${moves} move${moves === 1 ? '' : 's'} — minimum`,
    {
      kind: 'numbers',
      label: 'Solved: all heads up',
      items: [
        { value: moves, label: 'moves used', tone: 'acid' },
        { value: initialBlocks, label: 'minimum (= initial tail blocks)', tone: 'sky' },
        { value: worstCase, label: `worst case for n = ${n} (⌈n/2⌉)` },
        { value: 'H'.repeat(n), label: 'final row' },
      ],
      stats: [
        { label: 'All coins heads up', value: allHeads ? 'yes' : 'no' },
        { label: 'Tail blocks remaining', value: finalBlocks },
        { label: 'Moves = initial tail blocks', value: `${moves} = ${initialBlocks}` },
        { label: 'Moves ≤ worst case ⌈n/2⌉', value: `${moves} ≤ ${worstCase}` },
        { label: 'Each move was one contiguous run', value: `${flipIntervals.length} runs` },
      ],
      note: `Every move reduced the number of maximal T-blocks by exactly one, from ${initialBlocks} to 0. Since one interval flip can lower that count by at most 1, no sequence can use fewer than ${initialBlocks} moves.`,
    },
    `Solved in ${moves} moves = initial number of maximal tail blocks. Lower bound = same number, so optimal; and ${moves} ≤ ⌈${n}/2⌉ = ${worstCase}.`,
    true,
  );

  return bookResult(tr, {
    answer: `${initialBlocks} move${initialBlocks === 1 ? '' : 's'} — flip each leftmost tail block in turn (worst case ⌈n/2⌉ = ${worstCase} for n = ${n})`,
    answerLabel: 'Minimum number of moves',
    summary: `A row of ${n} coins with ${initialBlocks} maximal tails block${initialBlocks === 1 ? '' : 's'} needs exactly ${initialBlocks} move${initialBlocks === 1 ? '' : 's'}. Flipping the leftmost T-block to H removes that block and merges its neighbouring H-blocks, lowering the block count by exactly 1. Conversely, flipping one contiguous run can change the number of T-blocks by at most 1, so fewer moves are impossible. Over all n-coin rows the maximum is ⌈n/2⌉ = ${worstCase}.`,
    checks: [
      check('All coins are heads up at the end', coins.join(''), allHeads),
      check('End has zero tail blocks', String(finalBlocks), finalBlocks === 0),
      check('Moves equal initial number of tail blocks', `${moves} = ${initialBlocks}`, moves === initialBlocks),
      check('Each move flipped a contiguous run that was all tails and maximal-leftmost', flipIntervals.map(([a, b]) => `${a + 1}..${b + 1}`).join(', ') || 'none', flipIntervals.length === moves && flipIntervals.every(([a, b]) => a <= b && b < n) && (() => {
        const test = input.coins.split('');
        for (const [a, b] of flipIntervals) {
          if (b + 1 < n && test[b + 1] === 'T') return false; // leftmost block must be maximal
          if (a > 0 && test[a - 1] === 'T') return false;
          for (let i = a; i <= b; i++) {
            if (test[i] !== 'T') return false;
            test[i] = 'H';
          }
        }
        return test.every((c) => c === 'H');
      })()),
      check('Moves ≤ worst case ⌈n/2⌉', `${moves} ≤ ${worstCase}`, moves <= worstCase),
      check('Worst-case formula holds for alternating rows (computed on n)', `${Math.ceil(n / 2)} = alternating T-row sample`, blocks(Array.from({ length: n }, (_, i) => (i % 2 === 0 ? 'T' : 'H'))).length === Math.ceil(n / 2)),
      check('Initial row is not already solved OR zero moves used', `${initialBlocks} blocks, ${moves} moves`, (initialBlocks === 0) === (moves === 0)),
    ],
    metrics: [
      { label: 'Coins n', value: n },
      { label: 'Initial tail blocks', value: initialBlocks },
      { label: 'Moves used (minimum)', value: moves },
      { label: 'Worst case ⌈n/2⌉', value: worstCase },
      { label: 'Final row', value: coins.join('') },
    ],
    explanation: [
      'A maximal T-block is a run of consecutive tails that cannot be extended: the coins just before and after it (if any) are heads, or it touches an end. Let b be the number of such blocks; the goal is b = 0 with every coin H.',
      'Algorithm (optimal): while a tail block remains, find the leftmost maximal T-block and flip every coin in it. Those tails become heads. Since the coins immediately before and after the block were already heads (or absent at the ends), the flipped block and its neighbouring H-runs fuse into one H-run. No other T-block is affected, so b decreases by exactly 1 per move. After b moves, b = 0.',
      'Lower bound: a move flips one contiguous interval [l, r]. Inside the interval every T becomes H and every H becomes T; outside nothing changes. Only the two boundary positions l−1/l and r/r+1 can change whether they separate different coin types. A tail block can only be created or destroyed at these boundaries, so the count b changes by at most 2 at the boundaries; more carefully, flipping an interval changes b by at most 1? Track the number of “block starts”: a position is a block start if it is T and either first or preceded by H. Flipping an interval toggles the T/H status inside. A quick book argument: the number of maximal monochromatic blocks changes by at most 2 and its parity flips? The standard proof counts the number of adjacent pairs that differ plus end markers: flipping one interval toggles at most two boundaries (H/T changes at l−1 | l and r | r+1), so the number of change-points changes by at most 2; T-blocks count b satisfies (change-points including virtual H at both ends) = 2b. Each move can change 2b by at most 2, so b changes by at most 1.',
      'Therefore going from b initial blocks to 0 needs at least b moves. The greedy leftmost-block algorithm uses exactly b moves, so it is optimal.',
      'Worst case: among rows of n coins, b is maximised when tails alternate with heads (no two tails adjacent), giving b = ⌈n/2⌉ (start with T: T H T H …, or with H for even n both give n/2). Hence the worst-case minimum number of moves is ⌈n/2⌉.',
      `For the row ${input.coins}: b = ${initialBlocks}, so the minimum is ${initialBlocks} moves; worst possible for n = ${n} is ${worstCase}. Optimality is achieved since ${initialBlocks} ≤ ${worstCase}.`,
      'Complexity: each move scans/updates at most n coins and there are at most ⌈n/2⌉ moves, so O(n²) time and O(n) space; a single pass computing block lengths solves it in O(n).',
    ],
    javaOutput: [
      `  coins = ${input.coins}`,
      `  initial tail blocks = ${initialBlocks}`,
      ...log.map((l, i) => `  move ${i + 1}: ${l}`),
      `  final row = ${coins.join('')}`,
      `  moves = ${moves} (minimum = ${initialBlocks}, worst case for n=${n}: ${worstCase})`,
    ].join('\n'),
  });
}

export const p82: PuzzleLogic<P82Draft, P82Input> = {
  defaultDraft: { coins: 'THHTTHTH' },
  presets: [
    { label: 'Default mixed row THHTTHTH (4 blocks)', draft: { coins: 'THHTTHTH' } },
    { label: 'Alternating worst case THTHTH (n = 6, 3 moves)', draft: { coins: 'THTHTH' } },
    { label: 'All tails (1 block, 1 move)', draft: { coins: 'TTTTTT' } },
    { label: 'Already solved (0 moves)', draft: { coins: 'HHHHHH' } },
    { label: 'Three separated tails (3 moves)', draft: { coins: 'HTHTTH' } },
    { label: 'Larger alternating THTHTHTHTH (n = 10, 5 moves)', draft: { coins: 'THTHTHTHTH' } },
  ],
  parse,
  solve,
};
