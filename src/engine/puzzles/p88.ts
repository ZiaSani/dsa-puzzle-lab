// Book puzzle 88 — Toads and Frogs
// A line of 2n + 1 cells: n Toads (T) occupy the first n cells, the middle cell
// is empty, and n Frogs (F) occupy the last n cells. Toads move only rightward,
// Frogs only leftward; a move is a slide into the adjacent empty cell or a jump
// over one opposing creature into the empty cell two positions away. Goal:
// F^n _ T^n (toads and frogs exchange places).
// The greedy algorithm (always take a jump when one is available; otherwise
// follow the slide schedule T, F, T, F, … then its reverse) is implemented by
// lineMoves(n) in bookUtil.ts. It performs exactly n² jumps and 2n slides:
//   • every Toad–Frog pair must pass each other once, and a jump is the only
//     way to pass → exactly n² jumps;
//   • total distance travelled by all creatures is 2n(n+1) cells (each Toad
//     moves n+1 cells, each Frog n+1 cells); jumps cover 2 cells each, so
//     slides cover 2n(n+1) − 2n² = 2n cells;
//   • total moves n² + 2n.
// The trace simulates every move, verifies legality, and checks the final state.
import type { PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { lineMoves, reqInt, type LineMove } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P88Draft = { n: number };
export type P88Input = { n: number };

function parse(draft: P88Draft): P88Input {
  return { n: reqInt(draft.n, 'number of toads (and frogs) n', 1, 7) };
}

function lineView(board: string[], active: [number, number] | null, moves: number, target: number, jumps: number, maxJumps: number, slides: number, label: string, note: string): ViewSpec {
  return {
    kind: 'tokens',
    label,
    items: board.map((ch, i) => ({
      text: ch === '_' ? '·' : ch,
      sub: ch === '_' ? 'empty' : `cell ${i + 1}`,
      tone: active !== null && (i === active[0] || i === active[1]) ? 'acid' : ch === 'T' ? 'amber' : ch === 'F' ? 'sky' : 'muted',
      ring: active !== null && (i === active[0] || i === active[1]),
    })),
    columns: Math.min(15, board.length),
    stats: [
      { label: 'Moves', value: `${moves} / ${target}` },
      { label: 'Jumps', value: `${jumps}${maxJumps > 0 ? ` / ${maxJumps}` : ''}` },
      { label: 'Slides', value: slides },
      { label: 'Board length', value: `${board.length} cells = 2n + 1` },
    ],
    note,
  };
}

function solve(input: P88Input) {
  const n = input.n;
  const tr = new BookTrace();
  const len = 2 * n + 1;
  const board = Array.from({ length: len }, (_, i) => (i < n ? 'T' : i === n ? '_' : 'F')) as string[];
  const goal = Array.from({ length: len }, (_, i) => (i < n ? 'F' : i === n ? '_' : 'T')) as string[];
  const moves: LineMove[] = lineMoves(n);
  const targetMoves = n * n + 2 * n;
  const targetJumps = n * n;
  const targetSlides = 2 * n;
  let jumps = 0, slides = 0, applied = 0;
  let everyMoveLegal = true;
  let replayBoard: string[] = board.slice();
  const log: string[] = [];

  // Count jumps/slides in lineMoves output up-front for stats display only after they are verified in the loop.
  let plannedJumps = 0, plannedSlides = 0;
  for (const m of moves) (m.jump ? plannedJumps++ : plannedSlides++);
  const target = moves.length;

  tr.push(
    `Initial line: ${board.join('')} (n = ${n})`,
    lineView(board, null, 0, targetMoves, 0, targetJumps, 0, `${n} Toads, one empty cell, ${n} Frogs`, `Toads (amber) move right; Frogs (sky) move left. A slide moves into the neighbouring empty cell; a jump leaps over one opposing creature into the empty cell two steps away. Goal: F^${n} _ T^${n} (all Toads and Frogs swap sides). The expected optimum is n² + 2n = ${targetMoves} moves: ${targetJumps} jumps and ${targetSlides} slides.`),
    `Line: ${board.join('')} → target ${goal.join('')}. Every Toad–Frog pair must pass exactly once (only a jump lets them pass), giving n² = ${targetJumps} jumps; tracking total distance gives 2n = ${targetSlides} slides.`,
    true,
  );

  for (let mi = 0; mi < moves.length; mi++) {
    const mv = moves[mi];
    const { from, to, jump, piece } = mv;
    // Validate against the live board.
    const srcOk = board[from] === piece;
    const dstOk = board[to] === '_';
    const dr = Math.sign(to - from);
    const dirOk = piece === 'T' ? (to > from) : (to < from);
    const step = Math.abs(to - from);
    const middleOk = step === 2 ? board[(from + to) / 2] !== '_' && board[(from + to) / 2] !== piece : true;
    const legal = srcOk && dstOk && dirOk && ((jump && step === 2) || (!jump && step === 1)) && middleOk;
    if (!legal) everyMoveLegal = false;
    // Apply to board.
    board[from] = '_';
    board[to] = piece;
    // Independent replay board.
    if (replayBoard[from] === piece && replayBoard[to] === '_' && dirOk && ((jump && step === 2) || (!jump && step === 1)) && middleOk) {
      replayBoard[from] = '_';
      replayBoard[to] = piece;
    } else {
      everyMoveLegal = false;
    }
    applied++;
    if (jump) jumps++; else slides++;
    const who = piece === 'T' ? 'Toad' : 'Frog';
    const action = jump ? `jumps over ${board[(from + to) / 2] === '_' ? '?' : piece === 'T' ? 'F' : 'T'} from cell ${from + 1} to cell ${to + 1}` : `slides from cell ${from + 1} to cell ${to + 1}`;
    log.push(`${applied}: ${piece} ${jump ? 'J' : 'S'} ${from + 1}->${to + 1}`);
    tr.push(
      `Move ${applied}: ${who} ${action}`,
      lineView(board, [from, to], applied, targetMoves, jumps, targetJumps, slides, `After move ${applied}`, `${who} (${piece}) ${action}. The empty cell moves from cell ${to + 1} to cell ${from + 1}. ${jump ? 'A jump is always taken when available.' : 'No jump was available, so a slide is made.'} Board: ${board.join('')}.`),
      `${who} ${piece}: cell ${from + 1} → cell ${to + 1} (${jump ? 'jump' : 'slide'}). Board: ${board.join('')}.`,
      applied === moves.length,
    );
  }

  const reachedGoal = board.every((c, i) => c === goal[i]);
  const replayReachedGoal = replayBoard.every((c, i) => c === goal[i]);
  const targetMet = applied === targetMoves && jumps === targetJumps && slides === targetSlides;

  tr.push(
    `Swapped in ${applied} moves = ${jumps} jumps + ${slides} slides = n² + 2n`,
    {
      kind: 'numbers',
      label: `Final line: ${board.join('')}`,
      items: [
        { value: applied, label: 'total moves (n² + 2n)', tone: 'acid' },
        { value: jumps, label: `jumps (n² = ${targetJumps})`, tone: 'violet' },
        { value: slides, label: `slides (2n = ${targetSlides})`, tone: 'sky' },
        { value: `${n}² + 2·${n}`, label: `= ${targetMoves}`, tone: 'teal' },
      ],
      stats: [
        { label: 'Final line equals F^n _ T^n', value: reachedGoal ? 'yes' : 'NO' },
        { label: 'Moves planned by lineMoves = expected n² + 2n', value: `${moves.length} = ${targetMoves}` },
        { label: 'Jumps = n²', value: `${jumps} = ${targetJumps}` },
        { label: 'Slides = 2n', value: `${slides} = ${targetSlides}` },
        { label: 'Every move legal when replayed on a fresh board', value: everyMoveLegal && replayReachedGoal ? 'yes' : 'NO' },
        { label: 'Planned jumps/slides from greedy schedule', value: `${plannedJumps} / ${plannedSlides}` },
      ],
      note: 'A jump is taken whenever one exists; otherwise the next slide in the palindrome schedule T, F, T, F, … followed by its reverse is performed. The move string is a palindrome, so the second half mirrors the first.',
    },
    `The line is now ${board.join('')}: n Frogs on the left, empty centre, n Toads on the right, after ${applied} = ${jumps} + ${slides} = n² + 2n moves. Replaying all moves on a fresh board reached the same goal, and every move was legal.`,
    true,
  );

  return bookResult(tr, {
    answer: `${applied} moves = ${n}² + 2·${n} = ${jumps} jumps + ${slides} slides`,
    answerLabel: 'Toads and Frogs',
    summary: `With n = ${n}, the greedy Toads-and-Frogs algorithm swaps all counters in n² + 2n = ${targetMoves} moves: ${jumps} jumps and ${slides} slides. Jumps are forced — the n Toads and n Frogs must reverse their relative order, every Toad–Frog pair has to pass once, and only a jump over an opposing counter lets a pair pass: n·n = n² jumps. The total distance all counters must move is n(n+1) for Toads plus n(n+1) for Frogs = 2n(n+1); jumps cover 2n² of it, leaving 2n slides.`,
    checks: [
      check('Final line is F^n _ T^n', board.join(''), reachedGoal && replayReachedGoal),
      check('Every move is a legal slide or jump', `${applied} moves replayed`, everyMoveLegal),
      check('Total moves = n² + 2n', `${applied} = ${targetMoves}`, applied === targetMoves && targetMet),
      check('Jumps = n²', `${jumps} = ${targetJumps}`, jumps === targetJumps),
      check('Slides = 2n', `${slides} = ${targetSlides}`, slides === targetSlides),
      check('lineMoves schedule is complete and reaches the goal', `${moves.length} moves`, moves.length === targetMoves && plannedJumps === targetJumps && plannedSlides === targetSlides),
      check('Toads never moved left; Frogs never moved right', `${applied} moves`, moves.every((m) => (m.piece === 'T' ? m.to > m.from : m.to < m.from))),
    ],
    metrics: [
      { label: 'n (Toads = Frogs)', value: n },
      { label: 'Board length 2n + 1', value: len },
      { label: 'Total moves (n² + 2n)', value: applied },
      { label: 'Jumps (n²)', value: jumps },
      { label: 'Slides (2n)', value: slides },
      { label: 'Final line', value: board.join('') },
    ],
    explanation: [
      'The board has 2n + 1 cells: Toads T in cells 1..n, an empty cell at n + 1, and Frogs F in cells n + 2..2n + 1. Toads may only move right and Frogs only move left. A move slides a counter into the adjacent empty cell, or jumps it over exactly one opposing counter into the empty cell two away.',
      'Lower bound on jumps: the n Toads and n Frogs must completely exchange sides, so every Toad–Frog pair reverses its left/right order. Counters only change relative order when one jumps over the other; Toads never jump Toads and Frogs never jump Frogs, and a jump can reverse exactly one pair. There are n·n = n² Toad–Frog pairs, so any solution needs exactly n² jumps (never more, never fewer).',
      'Slide count: Toad i (from the left, 1 ≤ i ≤ n) starts in cell i and must end in cell n + 1 + i, moving n + 1 cells. Summed over Toads: n(n + 1). By symmetry Frogs also travel n(n + 1) cells, so all creatures together advance 2n(n + 1) cells. A jump carries a counter 2 cells and there are n² jumps → 2n² cells covered by jumps. The remaining 2n(n + 1) − 2n² = 2n cells must be covered by slides (1 cell each): exactly 2n slides. Total moves n² + 2n.',
      'Algorithm (greedy, “jump whenever possible”): if any legal jump exists, make it — the jump is unique. Otherwise slide the counter chosen by the palindrome schedule S_T, S_F, S_T, S_F, … for the first n slides, followed by its reverse for the last n slides, jumping whenever a jump appears.',
      'Why the greedy works: slides create T F _ or _ T F patterns that the next jump converts; the jump sequence alternates with slides so that the empty cell keeps travelling through the mixed zone. The complete move sequence is a palindrome of 2n + n² letters: the first half (n slides and some jumps) turns T^n _ F^n into an alternating T F T F … pattern with the empty cell at the left or right end according to parity; the second half undoes the pattern symmetrically to produce F^n _ T^n.',
      'Formally, one can verify by induction on the number of slides that after the first n scheduled slides (and the jumps triggered by them) the Toads and Frogs alternate, and from the symmetric position the reversed schedule completes the swap. The trace does not rely on this proof: it simulates every move, checks that the source holds the indicated creature, the destination is the empty cell, the direction is allowed, and a jump passes over an opposing counter, then checks the final board equals F^n _ T^n.',
      `For n = ${n}: n² + 2n = ${n * n} + ${2 * n} = ${targetMoves} moves = ${jumps} jumps + ${slides} slides; final board ${board.join('')}.`,
      'Complexity: n² + 2n moves, each simulated in O(1) with a direct array or O(n) if the board is scanned, so O(n²) or O(n³) depending on implementation; here the board snapshot per frame costs O(n) per move.',
    ],
    javaOutput: [
      `  n = ${n}`,
      ...log.map((l) => `  move ${l}`),
      `  final board = ${board.join('')}`,
      `  moves = ${applied} (jumps ${jumps}, slides ${slides}), expected ${targetMoves} = ${n}^2 + 2*${n}`,
      `  reached goal = ${reachedGoal}, all moves legal = ${everyMoveLegal}`,
    ].join('\n'),
  });
}

export const p88: PuzzleLogic<P88Draft, P88Input> = {
  defaultDraft: { n: 3 },
  presets: [
    { label: 'Book example n = 3 (15 moves = 9 jumps + 6 slides)', draft: { n: 3 } },
    { label: 'Book example n = 2 (8 moves = 4 jumps + 4 slides)', draft: { n: 2 } },
    { label: 'Smallest n = 1 (3 moves = 1 jump + 2 slides)', draft: { n: 1 } },
    { label: 'n = 4 (24 moves = 16 jumps + 8 slides)', draft: { n: 4 } },
    { label: 'n = 6 (48 moves = 36 jumps + 12 slides)', draft: { n: 6 } },
    { label: 'Largest n = 7 (63 moves = 49 jumps + 14 slides)', draft: { n: 7 } },
  ],
  parse,
  solve,
};
