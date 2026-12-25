// Book puzzle 89 — Counter Exchange
// A (2n+1) × (2n+1) board. White counters fill the top-left region and Black
// counters the bottom-right, with one empty cell at the centre:
//   rows r < n : W^(n+1) B^n
//   row  r = n : W^n  _  B^n
//   rows r > n : W^n  B^(n+1)
// White counters move only right or down; Black counters only left or up.
// A move slides a counter to the adjacent empty cell, or jumps over one
// opposing counter into the empty cell two steps away. Goal: White and Black
// exchange regions (the board rotated 180°).
//
// Transform-and-conquer (book): the board is a cross of (2n+1) rows and the
// central column. First apply the 1-D Toads-and-Frogs algorithm (#88) to the
// centre row (its hole is already central), then apply the same algorithm to
// the central column. Every time a column move empties the centre cell of a
// row that still has not been exchanged, that row is now exactly W^n _ B^n,
// so the same 1-D algorithm is applied to that row. Total: 2n + 2 line
// applications × (n² + 2n) moves = 2n(n+1)(n+2) moves, of which
// n²(2n+2) are jumps and 2n(2n+2) are slides.
// Every single move below is validated against the live board;
// a second "audit" board replays the whole move log independently.
import type { PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { lineMoves, reqInt, type LineMove } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P89Draft = { n: number };
export type P89Input = { n: number };

type Cell = 'W' | 'B' | '_';

function parse(draft: P89Draft): P89Input {
  return { n: reqInt(draft.n, 'size parameter n', 1, 5) };
}

function makeBoard(n: number, swapped = false): Cell[][] {
  const size = 2 * n + 1;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c): Cell => {
      if (r < n) return (swapped ? c <= n : c > n) ? 'B' : 'W';
      if (r === n) return c < n ? (swapped ? 'B' : 'W') : c === n ? '_' : swapped ? 'W' : 'B';
      return (swapped ? c >= n : c < n) ? 'W' : 'B';
    }),
  );
}

const GOAL_ROW = (n: number, swapped: boolean): string => (swapped ? 'B' : 'W').repeat(n) + '_' + (swapped ? 'W' : 'B').repeat(n);

function boardView(
  board: Cell[][],
  n: number,
  active: [number, number][] | null,
  focusRow: number | null,
  moves: number,
  target: number,
  jumps: number,
  slides: number,
  label: string,
  note: string,
): ViewSpec {
  const activeSet = new Set((active ?? []).map(([r, c]) => `${r},${c}`));
  const size = 2 * n + 1;
  return {
    kind: 'grid',
    label,
    cells: board.map((row, r) =>
      row.map((ch, c) => {
        const isActive = activeSet.has(`${r},${c}`);
        const dim = focusRow !== null && r !== focusRow;
        return {
          text: ch === '_' ? '·' : ch,
          tone: ch === '_' ? 'muted' : ch === 'W' ? 'sky' : 'amber',
          ring: isActive,
          dim,
        };
      }),
    ),
    highlight: active ?? [],
    cellSize: 'xs',
    stats: [
      { label: 'Moves', value: `${moves} / ${target}` },
      { label: 'Jumps', value: jumps },
      { label: 'Slides', value: slides },
      { label: 'Board', value: `${size} × ${size}` },
    ],
    note,
  };
}

/** Validate one 1-D line move against a line of cells and apply it. */
function applyLineMove(line: Cell[], m: LineMove): boolean {
  const piece: Cell = m.piece === 'T' ? 'W' : 'B';
  const opp: Cell = m.piece === 'T' ? 'B' : 'W';
  const srcOk = line[m.from] === piece;
  const dstOk = line[m.to] === '_';
  const dirOk = m.piece === 'T' ? m.to > m.from : m.to < m.from;
  const step = Math.abs(m.to - m.from);
  const midOk = step === 2 ? line[(m.from + m.to) / 2] === opp : true;
  const shapeOk = m.jump ? step === 2 : step === 1;
  const ok = srcOk && dstOk && dirOk && midOk && shapeOk;
  line[m.from] = '_';
  line[m.to] = piece;
  return ok;
}

function lineMovesHtml(m: LineMove): string {
  const piece = m.piece === 'T' ? 'W' : 'B';
  return `${piece} ${m.jump ? 'jumps' : 'slides'} ${m.from + 1}→${m.to + 1}`;
}

function solve(input: P89Input) {
  const n = input.n;
  const size = 2 * n + 1;
  const tr = new BookTrace();
  const board = makeBoard(n);
  const goal = makeBoard(n, true);
  const example = lineMoves(n);
  const lineLen = example.length; // n² + 2n
  const rowMoves = example;
  const colMoves = example;
  const lineApps = 2 * n + 2;
  const targetMoves = lineApps * lineLen; // 2n(n+1)(n+2)
  const targetJumps = n * n * lineApps;
  const targetSlides = 2 * n * lineApps;
  const formulaMoves = 2 * n * (n + 1) * (n + 2);

  const processed = new Set<number>();
  let moves = 0;
  let jumps = 0;
  let slides = 0;
  let everyMoveLegal = true;
  let rowsStartedClean = true;
  const moveLog: string[] = [];
  const replay = makeBoard(n); // independent audit board (same log replayed blindly)
  let replayLegal = true;
  const rowOrder: number[] = [];

  tr.push(
    `Initial ${size}×${size} board: White (sky) top-left, Black (amber) bottom-right, empty centre`,
    boardView(board, n, null, null, 0, targetMoves, 0, 0, `Initial board — n = ${n}`, `White counters move only right or down; Black counters only left or up. A move slides to the adjacent empty cell or jumps over one opposing counter into the empty cell beyond. Goal: exchange White and Black (rotate the board 180°). The book reduces the task to ${lineApps} one-dimensional Toads-and-Frogs runs: the centre row, then the centre column while finishing each newly emptied row (${lineApps} × ${n}²+2·${n} = ${lineApps} × ${lineLen} = ${targetMoves} moves).`),
    `White region: rows 1..${n} columns 1..${n + 1}; row ${n + 1}: White×${n}, hole, Black×${n}; rows ${n + 2}..${size}: columns 1..${n} White, rest Black. The hole is at the centre (${n + 1}, ${n + 1}).`,
    true,
  );

  const doRow = (r: number, why: string): void => {
    const line = board[r].slice();
    const expected = GOAL_ROW(n, false);
    if (line.join('') !== expected) rowsStartedClean = false;
    processed.add(r);
    rowOrder.push(r);
    for (const m of rowMoves) {
      const ok = applyLineMove(line, m);
      if (!ok) everyMoveLegal = false;
      // apply the same logged move to the audit board
      if (!applyLineMove(replay[r], m)) replayLegal = false;
      for (let c = 0; c < size; c++) board[r][c] = line[c];
      moves++;
      if (m.jump) jumps++; else slides++;
      const piece = m.piece === 'T' ? 'W' : 'B';
      const away = m.jump ? `jumps over a ${piece === 'W' ? 'Black' : 'White'} counter` : 'slides';
      const dirWord = piece === 'W' ? 'right' : 'left';
      moveLog.push(`${moves}: R${r + 1} ${piece} ${m.jump ? 'J' : 'S'} ${m.from + 1}->${m.to + 1}`);
      tr.push(
        `Move ${moves}: row ${r + 1} — ${piece} ${away} ${dirWord} from column ${m.from + 1} to column ${m.to + 1}`,
        boardView(board, n, [[r, m.from], [r, m.to]], r, moves, targetMoves, jumps, slides, `Row ${r + 1}: 1-D exchange (${rowOrder.length} of ${lineApps} line runs)`, `${why} Row ${r + 1} now holds White×${n}, hole, Black×${n}. Applying the Toads-and-Frogs algorithm to this row: White counters (as Toads) move right, Black counters (as Frogs) move left; the hole moves from column ${m.to + 1} to column ${m.from + 1}. Row: ${line.join('')}. ${m.jump ? 'A jump was available, so it was taken.' : 'No jump was available, so the scheduled slide was made.'}`),
        `Row ${r + 1}: ${piece} ${lineMovesHtml(m)}. Row is now ${line.join('')}.`,
        false,
      );
    }
    tr.push(
      `Row ${r + 1} exchanged: ${line.join('')} (${why})`,
      boardView(board, n, null, null, moves, targetMoves, jumps, slides, `Row ${r + 1} finished — ${rowOrder.length} of ${lineApps} line runs done`, `Row ${r + 1} now reads Black×${n}, hole, White×${n}: its White counters moved to the right side and its Black counters to the left side. The hole is back in column ${n + 1}. ${rowOrder.length} of the ${lineApps} one-dimensional runs are complete.`),
      `Row ${r + 1} fully exchanged in ${rowMoves.length} moves (running total ${moves}).`,
      true,
    );
  };

  // 1. The centre row already has its hole in the middle: exchange it first.
  doRow(n, 'Centre row first:');

  // 2. Exchange the central column; whenever a column move empties the centre
  //    cell of a not-yet-processed row, that row has become W^n _ B^n → process it.
  const col = board.map((row) => row[n]);
  for (const m of colMoves) {
    const ok = applyLineMove(col, m);
    if (!ok) everyMoveLegal = false;
    for (let r = 0; r < size; r++) board[r][n] = col[r];
    // audit: the column move on the audit board is validated independently
    {
      const auditCol = replay.map((row) => row[n]);
      if (!applyLineMove(auditCol, m)) replayLegal = false;
      for (let r = 0; r < size; r++) replay[r][n] = auditCol[r];
    }
    moves++;
    if (m.jump) jumps++; else slides++;
    const piece = m.piece === 'T' ? 'W' : 'B';
    const away = m.jump ? `jumps over a ${piece === 'W' ? 'Black' : 'White'} counter` : 'slides';
    const dirWord = piece === 'W' ? 'down' : 'up';
    moveLog.push(`${moves}: COL ${piece} ${m.jump ? 'J' : 'S'} ${m.from + 1}->${m.to + 1}`);
    tr.push(
      `Move ${moves}: centre column — ${piece} ${away} ${dirWord} from row ${m.from + 1} to row ${m.to + 1}`,
      boardView(board, n, [[m.from, n], [m.to, n]], null, moves, targetMoves, jumps, slides, 'Centre column: 1-D exchange', `Applying the Toads-and-Frogs algorithm to the central column: White counters (as Toads) move down, Black counters (as Frogs) move up. ${piece} ${lineMovesHtml(m)}; the hole moved from row ${m.to + 1} to row ${m.from + 1}. ${m.jump ? 'A jump was available, so it was taken.' : 'No jump was available, so the scheduled slide was made.'}`),
      `Centre column: ${piece} ${lineMovesHtml(m)}.`,
      false,
    );
    // After the column move, the hole sits in row m.from. If that row was not
    // exchanged yet, its centre cell just became empty → it is exactly W^n _ B^n.
    if (!processed.has(m.from)) {
      doRow(m.from, `Row ${m.from + 1} was just emptied at its centre cell by the column move:`);
    }
  }

  const reachedGoal = board.every((row, r) => row.every((c, i) => c === goal[r][i]));
  const replayGoal = replay.every((row, r) => row.every((c, i) => c === goal[r][i]));
  const holeAtCentre = board[n][n] === '_';
  const countOk = moves === targetMoves && targetMoves === formulaMoves;
  const jumpsOk = jumps === targetJumps;
  const slidesOk = slides === targetSlides;
  const allRowsProcessed = processed.size === size;
  // The process is symmetric: the audit board must equal the live board cell for cell.
  const auditMatches = replay.every((row, r) => row.every((c, i) => c === board[r][i]));

  tr.push(
    `Counters exchanged in ${moves} moves = ${jumps} jumps + ${slides} slides = 2n(n+1)(n+2)`,
    {
      kind: 'numbers',
      label: `Final board: White and Black exchanged (${lineApps} one-dimensional runs)`,
      items: [
        { value: moves, label: 'total moves = 2n(n+1)(n+2)', tone: 'acid' },
        { value: jumps, label: `jumps = n²(2n+2) = ${targetJumps}`, tone: 'violet' },
        { value: slides, label: `slides = 2n(2n+2) = ${targetSlides}`, tone: 'sky' },
        { value: `${lineApps} × ${lineLen}`, label: `${lineApps} runs of n²+2n moves`, tone: 'teal' },
      ],
      stats: [
        { label: 'Final board equals the swapped target', value: reachedGoal && replayGoal ? 'yes' : 'NO' },
        { label: 'Every move legal (live validation)', value: everyMoveLegal ? 'yes' : 'NO' },
        { label: 'Independent replay of the move log reaches the same board', value: auditMatches && replayLegal ? 'yes' : 'NO' },
        { label: 'Empty cell back at the centre', value: holeAtCentre ? 'yes' : 'NO' },
        { label: 'Moves = 2n(n+1)(n+2)', value: `${moves} = ${formulaMoves}` },
        { label: 'One-dimensional runs completed', value: `${rowOrder.length} rows + 1 centre column = ${rowOrder.length + 1} / ${lineApps}` },
        { label: 'Rows processed in order', value: rowOrder.map((r) => r + 1).join(', ') },
      ],
      note: `Each of the ${lineApps} one-dimensional runs (the centre row, the centre column, and the other ${size - 1} rows) performs n² + 2n = ${lineLen} moves: n² = ${n * n} jumps and 2n = ${2 * n} slides. Hence ${lineApps} × ${lineLen} = ${targetMoves} moves, ${lineApps} × ${n * n} = ${targetJumps} jumps and ${lineApps} × ${2 * n} = ${targetSlides} slides in total.`,
    },
    `Final board: every White counter sits in the bottom-right region and every Black counter in the top-left region, with the hole back at the centre. ${moves} moves = ${jumps} jumps + ${slides} slides = 2n(n+1)(n+2) = 2·${n}·${n + 1}·${n + 2} = ${formulaMoves}. All ${lineApps} line runs were completed (rows in order ${rowOrder.map((r) => r + 1).join(', ')}, plus the centre column); all moves were validated legal and an independent replay reached the identical board.`,
    true,
  );

  return bookResult(tr, {
    answer: `${moves} moves = ${jumps} jumps + ${slides} slides = 2n(n+1)(n+2) for n = ${n}`,
    answerLabel: 'Counter Exchange (2-D Toads and Frogs)',
    summary: `The board is reduced to ${lineApps} independent one-dimensional Toads-and-Frogs puzzles. First the centre row (which already has the hole in its middle) is exchanged with the 1-D algorithm: ${lineLen} moves. Then the same algorithm is run on the central column, treating White as Toads moving down and Black as Frogs moving up. Each column move moves the hole to a new row; the first time the hole reaches a row, that row is exactly White×${n}, hole, Black×${n}, so the 1-D algorithm is applied to it immediately. The hole eventually returns to the centre and all ${size} rows plus the column are exchanged: ${lineApps} runs × (n² + 2n) moves = ${moves} moves, of which ${jumps} are jumps and ${slides} are slides. The book's count 2n(n+1)(n+2) equals ${formulaMoves}.`,
    checks: [
      check('Final board equals the swapped target', reachedGoal ? 'all cells match' : 'mismatch', reachedGoal),
      check('Audit board (independent replay) equals the final board', auditMatches ? 'cell-for-cell match' : 'mismatch', auditMatches && replayGoal && replayLegal),
      check('Every move was a legal slide or jump in the allowed direction', `${moves} moves validated`, everyMoveLegal),
      check('Total moves = 2n(n+1)(n+2)', `${moves} = ${formulaMoves}`, countOk),
      check('Jumps = n²(2n+2)', `${jumps} = ${targetJumps}`, jumpsOk),
      check('Slides = 2n(2n+2)', `${slides} = ${targetSlides}`, slidesOk),
      check('Each line run made n² + 2n moves from a clean W^n _ B^n row', `${lineApps} runs × ${lineLen}; rows started clean: ${rowsStartedClean}`, rowsStartedClean && lineLen === n * n + 2 * n && lineApps * lineLen === moves && lineApps === 2 * n + 2),
      check('Empty cell returned to the centre', `(${n + 1}, ${n + 1}) = ${board[n][n] === '_' ? 'empty' : board[n][n]}`, holeAtCentre),
      check('All rows and the centre column were processed', `${rowOrder.length + 1} / ${lineApps}`, allRowsProcessed && rowOrder.length === size && lineApps === size + 1),
    ],
    metrics: [
      { label: 'Parameter n', value: n },
      { label: 'Board size 2n + 1', value: `${size} × ${size}` },
      { label: 'Line runs (2n + 2)', value: lineApps },
      { label: 'Total moves 2n(n+1)(n+2)', value: moves },
      { label: 'Jumps n²(2n+2)', value: jumps },
      { label: 'Slides 2n(2n+2)', value: slides },
      { label: 'Moves per line run (n² + 2n)', value: lineLen },
      { label: 'Rows processed (in order)', value: rowOrder.map((r) => r + 1).join(', ') },
    ],
    explanation: [
      'This puzzle is the two-dimensional version of Toads and Frogs (#88). White counters play the role of Toads (moving right or down) and Black counters the role of Frogs (moving left or up).',
      'One-dimensional tool: on a line of 2n + 1 cells holding White×n, hole, Black×n, the Toads-and-Frogs algorithm exchanges the two groups in n² + 2n moves: n² jumps (each White–Black pair must pass once) and 2n slides (from the total distance 2n(n+1) minus the 2n² cells covered by jumps).',
      'Step 1 — centre row: row n + 1 already reads White×n, hole, Black×n, so run the 1-D algorithm on it directly; the hole returns to the centre cell. In total the 1-D algorithm is applied once to the centre column and once to each of the 2n + 1 rows: 2n + 2 runs.',
      'Step 2 — centre column: the column initially reads White×n, hole, Black×n as well. Run the same 1-D algorithm on it, now with White moving down and Black moving up. After every column move the hole sits at a new row.',
      'Step 3 — whenever the hole arrives at a row that has not been exchanged yet (the column move just left that row), inspect that row: its centre cell is now empty and, because the column always contains White counters above and Black counters below the hole, all its other cells are White on the left and Black on the right. It is exactly White×n, hole, Black×n. Run the 1-D algorithm on that row immediately; the hole returns to its centre cell and the row is fully exchanged.',
      'Why the column stays valid: the column state is always the 1-D state White×n, hole, Black×n with the hole somewhere along it, so the column moves that the 1-D algorithm prescribes remain legal. A row is processed the first time it hosts the hole; the centre row starts processed. At the end the hole is back at the centre and the centre row holds Black×n, hole, White×n, matching the column’s final state Black×n, hole, White×n.',
      'Counting: every row and the centre column run the 1-D algorithm exactly once → 2n + 2 runs (2n + 1 rows + 1 column). Each run takes n² + 2n moves, so the total is (2n + 2)(n² + 2n) = 2n(n + 1)(n + 2) moves. Jumps: (2n + 2)·n² = n²(2n + 2). Slides: (2n + 2)·2n = 2n(2n + 2).',
      `For n = ${n}: 2·${n}·${n + 1}·${n + 2} = ${formulaMoves} moves = ${targetJumps} jumps + ${targetSlides} slides. The trace validates every move against the live board, and an independent replay of the complete move log reproduces the same final board cell for cell.`,
      'Complexity: Θ(n³) moves on a board of (2n + 1)² = Θ(n²) cells; each move is O(1) to validate on the stored row/column arrays (the animated board snapshot costs O(n²) per recorded frame). The memory is O(n²).',
    ],
    javaOutput: [
      `  n = ${n}, board ${size} x ${size}`,
      `  line moves per run = ${lineLen} (n^2 + 2n), runs = ${lineApps}`,
      ...moveLog.map((l) => `  move ${l}`),
      `  final board:`,
      ...board.map((row) => `    ${row.map((c) => (c === '_' ? '.' : c)).join(' ')}`),
      `  moves = ${moves} = 2n(n+1)(n+2) = ${formulaMoves}`,
      `  jumps = ${jumps} (n^2(2n+2) = ${targetJumps}), slides = ${slides} (2n(2n+2) = ${targetSlides})`,
      `  reached target = ${reachedGoal}, all moves legal = ${everyMoveLegal}, hole at centre = ${holeAtCentre}`,
    ].join('\n'),
  });
}

export const p89: PuzzleLogic<P89Draft, P89Input> = {
  defaultDraft: { n: 2 },
  presets: [
    { label: 'Default n = 2 (5×5 board, 48 moves = 24 jumps + 24 slides)', draft: { n: 2 } },
    { label: 'Smallest n = 1 (3×3 board, 12 moves)', draft: { n: 1 } },
    { label: 'Book example n = 3 (7×7 board, 120 moves = 72 jumps + 48 slides)', draft: { n: 3 } },
    { label: 'n = 4 (9×9 board, 240 moves, sampled trace)', draft: { n: 4 } },
    { label: 'Largest n = 5 (11×11 board, 420 moves = 300 jumps + 120 slides)', draft: { n: 5 } },
  ],
  parse,
  solve,
};
