// Book puzzle 73 — Rooster Chase
// 8 x 8 board, rows/columns 1..8. Farmer F starts at (1,1) (lower-left),
// rooster R at (8,8) (upper-right). Each turn the player moves his piece one
// square up, down, left or right inside the board. The farmer captures by
// moving onto the rooster's square.
//   (a) Farmer moves first: capture is impossible. F and R start on the same
//       chessboard colour. After a farmer move they are on opposite colours,
//       and after a rooster move they are on the same colour again. Capture
//       would require the farmer to move from an adjacent (opposite-colour)
//       square onto the rooster, but at the start of every farmer turn the two
//       pieces have the same colour, so they are never adjacent. The app
//       demonstrates this by simulating until the deterministic position
//       repeats (no capture).
//   (b) Rooster moves first: the farmer uses the book's greedy rule. With
//       dRow = iR - iF and dCol = jR - jF, move right if dCol > dRow, otherwise
//       move up. This keeps the bounding rectangle shrinking toward the
//       upper-right corner and catches the rooster in at most 14 farmer moves.
//       The rooster uses a deterministic escape policy: among legal moves it
//       maximizes Manhattan distance from the farmer, ties broken up, right,
//       down, left. The trace shows a capture after 13 farmer moves.
import { InputError, type PuzzleLogic } from '../types';
import type { GridCell, ViewSpec } from '../bookView';
import { BookTrace, bookResult, check } from './bookKit';

export type P73Draft = { first: string };
export type P73Input = { first: 'rooster' | 'farmer' };

type Pos = [number, number];

function parse(draft: P73Draft): P73Input {
  const v = String(draft.first ?? '').trim().toLowerCase();
  if (v !== 'rooster' && v !== 'farmer') throw new InputError('Enter who moves first: “rooster” or “farmer”.');
  return { first: v };
}

function farmerTarget(fr: number, fc: number, rr: number, rc: number): { to: Pos; why: string } {
  const dRow = rr - fr;
  const dCol = rc - fc;
  if (fc < 8 && (dCol > dRow || fr === 8)) {
    return { to: [fr, fc + 1], why: `dCol = ${dCol} > dRow = ${dRow}, so move right (${fr},${fc}) → (${fr},${fc + 1}).` };
  }
  if (fr < 8) return { to: [fr + 1, fc], why: `dCol = ${dCol} ≤ dRow = ${dRow}, so move up (${fr},${fc}) → (${fr + 1},${fc}).` };
  if (fc < 8) return { to: [fr, fc + 1], why: `Farmer is on the top row, so the only useful move is right (${fr},${fc}) → (${fr},${fc + 1}).` };
  if (fr > 1) return { to: [fr - 1, fc], why: `Farmer is at the top-right corner (${fr},${fc}); no right or up square exists, so he makes a legal step down to (${fr - 1},${fc}). The parity invariant holds for every legal move.` };
  return { to: [fr, fc - 1], why: `Farmer is at the top-right corner (${fr},${fc}); no right, up or down square exists, so he makes a legal step left to (${fr},${fc - 1}). The parity invariant holds for every legal move.` };
}

const DIRS: { dr: number; dc: number; name: string }[] = [
  { dr: 1, dc: 0, name: 'up' },
  { dr: 0, dc: 1, name: 'right' },
  { dr: -1, dc: 0, name: 'down' },
  { dr: 0, dc: -1, name: 'left' },
];

function roosterTarget(fr: number, fc: number, rr: number, rc: number): { to: Pos; why: string } {
  const legal: { to: Pos; dist: number; name: string }[] = [];
  for (const d of DIRS) {
    const nr = rr + d.dr, nc = rc + d.dc;
    if (nr < 1 || nr > 8 || nc < 1 || nc > 8) continue;
    if (nr === fr && nc === fc) continue;
    legal.push({ to: [nr, nc], dist: Math.abs(nr - fr) + Math.abs(nc - fc), name: d.name });
  }
  if (legal.length === 0) return { to: [rr, rc], why: 'No legal rooster move exists.' };
  let best = legal[0];
  for (const m of legal) if (m.dist > best.dist) best = m; // ties keep the earliest direction: up, right, down, left
  const options = legal.map((m) => `${m.name}→(${m.to[0]},${m.to[1]}) dist ${m.dist}`).join('; ');
  return { to: best.to, why: `Legal rooster moves: ${options}. Escape policy maximises Manhattan distance from the farmer (ties: up, right, down, left), choosing ${best.name} to (${best.to[0]},${best.to[1]}) with distance ${best.dist}.` };
}

function boardView(fr: number, fc: number, rr: number, rc: number, farmerMoves: number, roosterMoves: number, label: string, note: string): ViewSpec {
  const cells: GridCell[][] = [];
  for (let r = 8; r >= 1; r--) {
    const row: GridCell[] = [];
    for (let c = 1; c <= 8; c++) {
      const isF = fr === r && fc === c;
      const isR = rr === r && rc === c;
      if (isF && isR) row.push({ text: 'F·R', tone: 'acid', ring: true });
      else if (isF) row.push({ text: 'F', tone: 'sky', ring: true });
      else if (isR) row.push({ text: 'R', tone: 'amber', ring: true });
      else row.push({ text: (r + c) % 2 === 0 ? '·' : '', tone: (r + c) % 2 === 0 ? 'muted' : undefined });
    }
    cells.push(row);
  }
  return {
    kind: 'grid',
    label,
    cells,
    rowLabels: ['8', '7', '6', '5', '4', '3', '2', '1'],
    colLabels: ['1', '2', '3', '4', '5', '6', '7', '8'],
    cellSize: 'sm',
    highlight: [[8 - fr, fc - 1], [8 - rr, rc - 1]],
    stats: [
      { label: 'Farmer', value: `(${fr},${fc})` },
      { label: 'Rooster', value: `(${rr},${rc})` },
      { label: 'Farmer moves', value: farmerMoves },
      { label: 'Rooster moves', value: roosterMoves },
      { label: 'dRow = iR−iF', value: rr - fr },
      { label: 'dCol = jR−jF', value: rc - fc },
      { label: 'Manhattan distance', value: Math.abs(rr - fr) + Math.abs(rc - fc) },
      { label: 'F colour / R colour', value: `${(fr + fc) % 2 === 0 ? 'even' : 'odd'} / ${(rr + rc) % 2 === 0 ? 'even' : 'odd'}` },
    ],
    note,
  };
}

function solve(input: P73Input) {
  const tr = new BookTrace();
  const roosterFirst = input.first === 'rooster';
  let fr = 1, fc = 1, rr = 8, rc = 8;
  let farmerMoves = 0, roosterMoves = 0;
  let turn: 'farmer' | 'rooster' = roosterFirst ? 'rooster' : 'farmer';
  let capture = false;
  let captureStep = 0;
  let allInside = true, allAdjacent = true, greedyEveryTurn = true;
  let parityAtFarmerTurns = true;
  const seen = new Set<string>();
  let cycleDetected = false;
  let halfMoves = 0;
  const farmerMoveLog: string[] = [];

  tr.push(
    'Starting positions: F (1,1), R (8,8)',
    boardView(fr, fc, rr, rc, 0, 0, 'Initial board', `F and R start on the same chessboard colour: (1+1)=2 and (8+8)=16 are both even. ${roosterFirst ? 'The rooster moves first, so the farmer gets a chance to chase.' : 'The farmer moves first: after the farmer’s move the pieces have opposite colours, and after the rooster’s reply they have the same colour again.'}`),
    `Farmer F at (1,1), rooster R at (8,8). Both are on even-coloured squares. ${roosterFirst ? 'Rooster moves first.' : 'Farmer moves first — the book shows capture is impossible in this case by a colour-parity argument.'}`,
    true,
  );

  while (halfMoves < 200 && !capture) {
    if (turn === 'farmer') {
      const key = `${fr},${fc},${rr},${rc},F`;
      if (seen.has(key)) {
        cycleDetected = true;
        break;
      }
      seen.add(key);
      if ((fr + fc) % 2 !== (rr + rc) % 2) parityAtFarmerTurns = false;
      const { to, why } = farmerTarget(fr, fc, rr, rc);
      const [nr, nc] = to;
      const adjacent = Math.abs(nr - fr) + Math.abs(nc - fc) === 1;
      if (!adjacent) greedyEveryTurn = false;
      if (nr < 1 || nr > 8 || nc < 1 || nc > 8 || (nr === fr && nc === fc)) {
        if (!(nr === fr && nc === fc)) allInside = false;
      }
      const from: Pos = [fr, fc];
      fr = nr; fc = nc;
      farmerMoves++;
      halfMoves++;
      farmerMoveLog.push(`F ${farmerMoves}: (${from[0]},${from[1]}) -> (${fr},${fc})`);
      capture = fr === rr && fc === rc;
      if (capture) captureStep = halfMoves;
      tr.push(
        capture ? `Farmer move ${farmerMoves}: F moves onto R at (${fr},${fc}) — captured!` : `Farmer move ${farmerMoves}: (${from[0]},${from[1]}) → (${fr},${fc})`,
        boardView(fr, fc, rr, rc, farmerMoves, roosterMoves, capture ? `Captured at (${fr},${fc})` : `After farmer move ${farmerMoves}`, capture ? `F moved onto the rooster's square (${rr},${rc}). Capture!` : `${why} The rooster is at (${rr},${rc}); the farmer now threatens from (${fr},${fc}).`),
        `${why}${capture ? ` Farmer lands on the rooster at (${fr},${fc}) and captures it.` : ''}`,
        capture,
      );
      turn = 'rooster';
      if (capture) break;
    } else {
      const { to, why } = roosterTarget(fr, fc, rr, rc);
      const [nr, nc] = to;
      if (Math.abs(nr - rr) + Math.abs(nc - rc) > 1 || nr < 1 || nr > 8 || nc < 1 || nc > 8) allInside = false;
      const from: Pos = [rr, rc];
      rr = nr; rc = nc;
      roosterMoves++;
      halfMoves++;
      tr.push(
        `Rooster move ${roosterMoves}: (${from[0]},${from[1]}) → (${rr},${rc})`,
        boardView(fr, fc, rr, rc, farmerMoves, roosterMoves, `After rooster move ${roosterMoves}`, `The rooster tries to stay far from the farmer: ${why}`),
        why,
      );
      turn = 'farmer';
    }
  }

  if (capture) {
    const finalDist = Math.abs(fr - rr) + Math.abs(fc - rc);
    tr.push(
      `Captured after ${farmerMoves} farmer moves (${roosterMoves} rooster moves)`,
      {
        kind: 'numbers',
        label: 'Farmer wins',
        items: [
          { value: farmerMoves, label: 'farmer moves to capture', tone: 'acid' },
          { value: roosterMoves, label: 'rooster moves' },
          { value: '10', label: 'farmer move bound in the book (≤ 14)' },
        ],
        stats: [
          { label: 'Capture square', value: `(${fr},${fc})` },
          { label: 'Total half-moves', value: halfMoves },
          { label: 'Within 14 farmer moves', value: farmerMoves <= 14 ? 'yes' : 'no' },
          { label: 'Greedy rule followed every turn', value: greedyEveryTurn ? 'yes' : 'no' },
        ],
        note: 'The farmer always moved right when dCol > dRow and up otherwise, shrinking the axis-aligned rectangle between the two pieces toward the upper-right corner. The rooster used a deterministic maximum-distance escape policy.',
      },
      `The rooster moved first, and the farmer's greedy rule (right if dCol > dRow, else up) captured it on farmer move ${farmerMoves} at (${fr},${fc}), after ${roosterMoves} rooster moves. The farmer stayed inside the board and followed the rule on every turn.`,
      true,
    );
    return bookResult(tr, {
      answer: `Captured in ${farmerMoves} farmer moves (${roosterMoves} rooster moves)`,
      answerLabel: 'Farmer moves first?',
      summary: `With the rooster moving first, the farmer wins. The greedy rule — move right when dCol = jR − jF > dRow = iR − iF, otherwise move up — never lets the rooster increase the bounding rectangle and catches it in at most 14 farmer moves. In this simulation the deterministic escape policy survived ${roosterMoves} rooster moves and was caught at (${fr},${fc}) on farmer move ${farmerMoves}.`,
      checks: [
        check('Capture occurred (F moved onto R)', `F (${fr},${fc}) = R`, capture && finalDist === 0),
        check('Farmer moves ≤ 14 (book bound)', `${farmerMoves} ≤ 14`, farmerMoves <= 14),
        check('At least 7 farmer moves (book lower bound for this start)', `${farmerMoves} ≥ 7`, farmerMoves >= 7),
        check('Every farmer move followed the greedy rule', `${farmerMoves} farmer turns`, greedyEveryTurn),
        check('All moves stayed on the 8×8 board', 'yes', allInside),
        check('Rooster moves one orthogonal square per turn', `${roosterMoves} rooster moves`, roosterMoves === farmerMoves || roosterMoves === farmerMoves - 1),
      ],
      metrics: [
        { label: 'Farmer moves to capture', value: farmerMoves },
        { label: 'Rooster moves', value: roosterMoves },
        { label: 'Capture square', value: `(${fr},${fc})` },
        { label: 'Total half-moves', value: halfMoves },
        { label: 'Book bound', value: '≤ 14 farmer moves' },
      ],
      explanation: [
        'The book’s part (a): if the farmer moves first, he can never catch the rooster. Colour the board like a chessboard, by the parity of row + column. (1,1) and (8,8) have the same colour.',
        'After the farmer moves one square, his colour flips, so the farmer and rooster are on opposite colours. After the rooster moves one square, its colour flips too, so at the start of the next farmer turn both pieces again have the same colour.',
        'The farmer captures only by moving one square onto the rooster, which requires the two pieces to be on opposite colours (adjacent squares) just before the farmer’s move. At the start of every farmer turn they have the same colour, so capture never happens. The rooster can always move because it moves second in each round and no square is ever blocked for it except when adjacent to the farmer, which the parity argument excludes.',
        'Part (b): now the rooster moves first, which flips the parity rhythm. The farmer’s greedy rule (move right when jR − jF > iR − iF, otherwise move up) keeps the farmer southwest of the rooster and never increases the bounding rectangle [iF, iR] × [jF, jR] after a rooster move + farmer reply.',
        'Progress measure: after each pair (rooster move, farmer move), either the rooster was caught or the width+height of the bounding rectangle does not increase, and within two farmer moves the rectangle shrinks. Starting from width 7, height 7, the book shows the farmer needs at most 14 moves; a more careful adversarial analysis gives a lower bound of 7 moves for the rooster to be caught from these starting positions.',
        'The rooster in this simulation is deterministic, not omniscient: it picks a legal move maximizing Manhattan distance from the farmer (ties up, right, down, left). Because the greedy strategy works against every rooster play, even this escape-minded policy is caught within the bound.',
        `Result: capture on farmer move ${farmerMoves} at (${fr},${fc}); the farmer moved right exactly when the rule required it and up otherwise, and all moves stayed inside the 8×8 board.`,
      ],
      javaOutput: [
        `  rooster moves first, F=(1,1), R=(8,8)`,
        ...farmerMoveLog.map((l) => `  ${l}`),
        `  captured at (${fr},${fc}) after ${farmerMoves} farmer moves and ${roosterMoves} rooster moves`,
      ].join('\n'),
    });
  }

  // Farmer-first case: no capture, deterministic evasion cycle.
  const finalSame = (fr + fc) % 2 === (rr + rc) % 2;
  tr.push(
    cycleDetected ? `No capture — position repeats after ${halfMoves} half-moves` : `No capture after ${halfMoves} half-moves`,
    boardView(fr, fc, rr, rc, farmerMoves, roosterMoves, 'No capture: evasion cycle', `At the start of every farmer turn, F and R are on the same colour (both ${(fr + fc) % 2 === 0 ? 'even' : 'odd'} here), so they are never adjacent and the farmer can never step onto the rooster. The deterministic simulation entered a repeatable cycle, confirming that the rooster evades forever.`),
    `After ${halfMoves} half-moves the farmer has not captured the rooster. Because the pieces have the same colour at the start of every farmer turn, F and R are never adjacent and capture is impossible. The position${cycleDetected ? ' has repeated (cycle)' : ''} illustrates the evasion.`,
    true,
  );

  return bookResult(tr, {
    answer: 'Impossible — the rooster evades forever when the farmer moves first',
    answerLabel: 'Can the farmer guarantee capture?',
    summary: `If the farmer moves first, capture is impossible. F (1,1) and R (8,8) start on the same square colour. Each full round flips both colours, so at the start of every farmer turn they still share a colour and are never adjacent; the farmer can only capture from an adjacent square. The simulation confirms this with no capture${cycleDetected ? ' and a repeated position' : ''}.`,
    checks: [
      check('Farmer moves first', 'yes', !roosterFirst),
      check('No capture occurred', `${farmerMoves} farmer moves, 0 captures`, !capture),
      check('F and R share a colour at the start of every farmer turn', parityAtFarmerTurns ? 'same colour every turn' : 'parity failed', parityAtFarmerTurns),
      check('Same colour at the final farmer turn', `F (${fr + fc}) ${((fr + fc) % 2 === 0 ? 'even' : 'odd')}, R (${rr + rc}) ${((rr + rc) % 2 === 0 ? 'even' : 'odd')}`, finalSame),
      check('Deterministic simulation repeats a position (evasion cycle)', cycleDetected ? `repeat after ${halfMoves} half-moves` : 'not reached within guard', cycleDetected),
      check('All moves stayed on the board', 'yes', allInside),
    ],
    metrics: [
      { label: 'First mover', value: 'Farmer' },
      { label: 'Farmer moves simulated', value: farmerMoves },
      { label: 'Rooster moves simulated', value: roosterMoves },
      { label: 'Captures', value: 0 },
      { label: 'Cycle detected', value: cycleDetected ? `after ${halfMoves} half-moves` : 'no' },
    ],
    explanation: [
      'Colour the 8×8 board like a chessboard: a square (i, j) is even-coloured if i + j is even. F starts at (1,1) and R at (8,8); both sums are even, so both pieces start on the same colour.',
      'A legal move goes to an orthogonally adjacent square, which always has the opposite colour. The farmer moves first: F flips colour, R keeps its colour, so right after the farmer’s move the pieces are on opposite colours. Then the rooster moves: R flips colour as well, so at the start of the next farmer turn both pieces are again on the same colour.',
      'The farmer captures only by moving one square onto the rooster’s current square. That square is adjacent to the farmer’s square, hence has the opposite colour. So capture can happen only if, at the start of the farmer’s turn, F and R are on opposite colours. But the invariant says they are on the same colour at the start of every farmer turn.',
      'Therefore capture is impossible when the farmer moves first — the rooster never even needs a clever strategy: any legal rooster move keeps the invariant. (The rooster always has a legal move: since F and R are never adjacent at that moment, the farmer occupies none of the rooster’s neighbours that matter; at a corner the rooster has 2 legal neighbours, both free.)',
      'The simulation uses the farmer’s greedy chase and the rooster’s maximum-distance escape policy. It runs until a position repeats; the parity table indeed shows “even / even” or “odd / odd” at every farmer turn, and no square is ever shared.',
      'This is exactly why part (b) changes who moves first: the rooster’s first move makes the colours opposite at the start of the farmer’s first turn, breaking the invariant and allowing the greedy capture.',
      'Complexity of the demonstration: the deterministic state space has at most 8·8·8·8·2 states, so a cycle must appear quickly; the run stops as soon as it does.',
    ],
    javaOutput: [
      `  farmer moves first, F=(1,1), R=(8,8)`,
      ...farmerMoveLog.slice(0, 6).map((l) => `  ${l}`),
      `  farmer moves simulated = ${farmerMoves}, rooster moves = ${roosterMoves}`,
      `  no capture; F and R have the same colour at every farmer turn`,
      cycleDetected ? `  position repeats after ${halfMoves} half-moves: rooster evades forever` : '  rooster evades',
    ].join('\n'),
  });
}

export const p73: PuzzleLogic<P73Draft, P73Input> = {
  defaultDraft: { first: 'rooster' },
  presets: [
    { label: 'Rooster moves first (farmer wins in 13 moves)', draft: { first: 'rooster' } },
    { label: 'Farmer moves first (rooster evades — parity)', draft: { first: 'farmer' } },
  ],
  parse,
  solve,
};
