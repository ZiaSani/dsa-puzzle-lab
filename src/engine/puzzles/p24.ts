// Puzzle 24 — Chessboard Colorings
// Java: Assignment3Puzzles.solveChessboardColoring()
// Original (n = 5):
//   (a) Knight: (n == 2 ? 1 : 2)  "(1 if n=2, 2 if n>2)"
//   (b) Bishop: n  "(column coloring)"
//   (c) King:   4  "(tiled 2x2 blocks)"
//   (d) Rook:   n  "(Latin square):" rows ((c - r + n) % n) + 1 formatted "%3d"
// Translation notes:
//  - n is configurable (2..10) and replaces the hardcoded 5. The formulas and print
//    strings are the Java ones. The colourings themselves are built explicitly so the
//    visualiser can verify them (parity colours, column index, 2x2 blocks, Latin square).
import { InputError, TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P24Draft = { n: number };
export type P24Input = { n: number };

export type P24State = {
  n: number;
  phase: 'init' | 'part' | 'rook' | 'done';
  active: 'none' | 'knight' | 'bishop' | 'king' | 'rook';
  knight?: number[][];
  bishop?: number[][];
  king?: number[][];
  rook?: number[][];
  minColors: { knight: number | null; bishop: number | null; king: number | null; rook: number | null };
  rookRow?: number;
  rookCol?: number;
  message: string;
};

const grid = (n: number, f: (r: number, c: number) => number) =>
  Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => f(r, c)));

function parse(draft: P24Draft): P24Input {
  const n = draft.n;
  if (typeof n !== 'number' || Number.isNaN(n)) throw new InputError('Enter the board size n.');
  if (!Number.isInteger(n)) throw new InputError('n must be a whole number.');
  if (n < 2 || n > 10) throw new InputError('Use a board size from 2 × 2 to 10 × 10.');
  return { n };
}

const clone2 = (m?: number[][]) => m?.map((row) => [...row]);

/** Check that no two pieces of the same colour attack each other. */
function verify(kind: 'knight' | 'bishop' | 'king' | 'rook', colors: number[][], n: number): { ok: boolean; conflicts: number } {
  let conflicts = 0;
  for (let r1 = 0; r1 < n; r1++) {
    for (let c1 = 0; c1 < n; c1++) {
      for (let r2 = 0; r2 < n; r2++) {
        for (let c2 = 0; c2 < n; c2++) {
          if (r1 === r2 && c1 === c2) continue;
          if (colors[r1][c1] !== colors[r2][c2]) continue;
          const dr = Math.abs(r1 - r2);
          const dc = Math.abs(c1 - c2);
          let attack = false;
          if (kind === 'knight') attack = (dr === 1 && dc === 2) || (dr === 2 && dc === 1);
          else if (kind === 'bishop') attack = dr === dc;
          else if (kind === 'king') attack = dr <= 1 && dc <= 1;
          else attack = dr === 0 || dc === 0;
          if (attack) conflicts++;
        }
      }
    }
  }
  return { ok: conflicts === 0, conflicts: conflicts / 2 };
}

function solve(input: P24Input): SolveOutput {
  const n = input.n;
  const tr = new TraceCollector();

  // --- (a) Knight: parity 2-colouring (1 colour when n = 2: no knight edges) ---
  const knightMin = n === 2 ? 1 : 2;
  const knight = grid(n, (r, c) => (n === 2 ? 0 : (r + c) % 2));

  // --- (b) Bishop: colour by column index ---
  const bishopMin = n;
  const bishop = grid(n, (_r, c) => c);

  // --- (c) King: 4 colours, each 2x2 block monochromatic ---
  const king = grid(n, (r, c) => (r % 2) * 2 + (c % 2));

  // --- (d) Rook: Latin square ---
  const rook = grid(n, (r, c) => ((c - r + n) % n) + 1);

  const emptyMin = { knight: null, bishop: null, king: null, rook: null } as P24State['minColors'];

  tr.push(
    'Set up the n × n board',
    { n, phase: 'init', active: 'none', minColors: { ...emptyMin }, message: `Colour the ${n} × ${n} board so that no two pieces of the same colour attack each other. Solve each piece type in turn.` },
    { detail: `A colouring must give every pair of mutually attacking squares different colours. For each piece type: knight, bishop, king, rook.` },
  );

  tr.push(
    `(a) Knight: ${knightMin} colour${knightMin === 1 ? '' : 's'} (n = ${n})`,
    { n, phase: 'part', active: 'knight', knight: clone2(knight), minColors: { ...emptyMin, knight: knightMin }, message: n === 2 ? 'On a 2×2 board no knight move is possible, so one colour suffices.' : 'Colour each square by the parity of (r + c). A knight move changes the square colour, so same-coloured squares never attack. Two colours are necessary because a knight graph on n ≥ 3 has at least one edge.' },
    { detail: n === 2 ? 'No knight edges exist on 2×2, so minimum = 1. The Java formula (n == 2 ? 1 : 2) returns 1.' : 'Checkerboard parity (r + c) mod 2: every knight move flips parity, so it is a proper 2-colouring; an edge forces at least 2 colours. Java formula: 2 for n > 2.' },
  );

  tr.push(
    `(b) Bishop: ${bishopMin} colours (column colouring)`,
    { n, phase: 'part', active: 'bishop', knight: clone2(knight), bishop: clone2(bishop), minColors: { ...emptyMin, knight: knightMin, bishop: bishopMin }, message: `Give every square in column c the colour c (0..${n - 1}). Same-coloured squares share a column and can never lie on one diagonal, so bishops never attack. A main diagonal has ${n} squares that all attack each other, so ${n} colours are also necessary.` },
    { detail: `Column colouring uses n = ${n} colours. A proper colouring needs at least n: each of the squares on a main diagonal attacks every other one, forming a clique of size n.` },
  );

  tr.push(
    '(c) King: 4 colours (2×2 blocks)',
    { n, phase: 'part', active: 'king', knight: clone2(knight), bishop: clone2(bishop), king: clone2(king), minColors: { ...emptyMin, knight: knightMin, bishop: bishopMin, king: 4 }, message: 'Colour square (r, c) by (r mod 2) × 2 + (c mod 2). Each 2×2 block gets all four colours, so no king can reach a same-coloured neighbour. Any 2×2 block is a clique of four mutually attacking squares, so 4 colours are necessary.' },
    { detail: 'The king attacks all 8 neighbours; the four squares of any 2×2 block attack each other, giving a 4-clique lower bound. Tiling the board with 2×2 colour classes achieves 4.' },
  );

  // --- (d) Rook: fill the Latin square cell by cell like the Java loop ---
  const rookPartial: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  const rookMin = n;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const val = ((c - r + n) % n) + 1;
      rookPartial[r][c] = val;
      const isLast = r === n - 1 && c === n - 1;
      tr.push(
        `(d) Rook Latin square: cell (${r + 1},${c + 1}) = ((${c} − ${r} + ${n}) mod ${n}) + 1 = ${val}`,
        {
          n,
          phase: 'rook',
          active: 'rook',
          knight: clone2(knight),
          bishop: clone2(bishop),
          king: clone2(king),
          rook: clone2(rookPartial),
          minColors: { knight: knightMin, bishop: bishopMin, king: 4, rook: isLast ? rookMin : null },
          rookRow: r,
          rookCol: c,
          message: `Each row and each column of the Latin square contains every number 1..${n} exactly once, so rooks of the same colour never share a row or column.`,
        },
        {
          detail: `Row ${r + 1} and column ${c + 1} receive value ${val}. A whole row attacks in every direction — n squares pairwise attack each other, so at least n = ${rookMin} colours are needed; the Latin square achieves n.`,
          important: isLast,
        },
      );
    }
  }

  tr.push(
    'All four colourings complete',
    {
      n,
      phase: 'done',
      active: 'none',
      knight: clone2(knight),
      bishop: clone2(bishop),
      king: clone2(king),
      rook: clone2(rook),
      minColors: { knight: knightMin, bishop: bishopMin, king: 4, rook: rookMin },
      message: `Knight ${knightMin}, bishop ${bishopMin}, king 4, rook ${rookMin}.`,
    },
    { detail: `Minimum colours on the ${n} × ${n} board — knight: ${knightMin}, bishop: ${bishopMin}, king: 4, rook: ${rookMin} (Latin square shown).`, important: true },
  );

  const javaOutput = [
    `  (a) Knight: ${n === 2 ? 1 : 2} (1 if n=2, 2 if n>2)`,
    `  (b) Bishop: ${n} (column coloring)`,
    '  (c) King:   4 (tiled 2x2 blocks)',
    `  (d) Rook:   ${n} (Latin square):`,
    ...rook.map((row) => '    ' + row.map((v) => String(v).padStart(3)).join('')),
  ].join('\n');

  const vKnight = verify('knight', knight, n);
  const vBishop = verify('bishop', bishop, n);
  const vKing = verify('king', king, n);
  const vRook = verify('rook', rook, n);

  const frames = tr.finish();
  return {
    ...frames,
    answer: `Knight ${knightMin} · Bishop ${bishopMin} · King 4 · Rook ${rookMin}`,
    answerLabel: `Minimum colours on the ${n} × ${n} board`,
    summary: `Knight: ${knightMin} colour${knightMin === 1 ? '' : 's'}${n === 2 ? ' (no knight moves on 2×2)' : ' by parity'}; bishop: ${bishopMin} colours by column; king: 4 colours in 2×2 blocks; rook: ${rookMin} colours via the cyclic Latin square.`,
    checks: [
      { label: '(a) Knight colouring has no conflicts', value: `${vKnight.conflicts} conflicts`, ok: vKnight.ok },
      { label: '(b) Bishop column colouring has no conflicts', value: `${vBishop.conflicts} conflicts`, ok: vBishop.ok },
      { label: '(c) King 2×2 block colouring has no conflicts', value: `${vKing.conflicts} conflicts`, ok: vKing.ok },
      { label: '(d) Rook Latin square has no conflicts', value: `${vRook.conflicts} conflicts`, ok: vRook.ok },
      { label: 'Every row/column is a permutation of 1..n', value: 'Latin square', ok: rook.every((row) => new Set(row).size === n) && Array.from({ length: n }, (_, c) => new Set(rook.map((row) => row[c])).size).every((s) => s === n) },
    ],
    metrics: [
      { label: 'Board', value: `${n} × ${n}` },
      { label: '(a) Knight', value: knightMin },
      { label: '(b) Bishop', value: bishopMin },
      { label: '(c) King', value: 4 },
      { label: '(d) Rook', value: rookMin },
    ],
    explanation: [
      'We want the minimum number of colour classes such that same-coloured squares never attack each other for a given piece. A lower bound comes from a clique (squares that all attack each other); an explicit colouring gives the matching upper bound.',
      `(a) Knight — a knight move changes (r + c) by 3 or 1, always odd, so parity (r + c) mod 2 gives a proper 2-colouring for n ≥ 3 (and at least one edge exists). On a 2 × 2 board there is no knight move at all, so one colour suffices. Formula: n == 2 ? 1 : 2.`,
      `(b) Bishop — colour each square by its column. A bishop stays on one diagonal, which visits every column at most once, so same-coloured (same-column) squares never attack. A main diagonal of length n is a clique of size n, so n colours are necessary.`,
      `(c) King — colour by (r mod 2) × 2 + (c mod 2): every 2 × 2 block of the board contains all four colours. A king attacks every square in its 2 × 2 neighbourhood, and the four squares of any 2 × 2 block form a clique, so 4 colours are both necessary and sufficient.`,
      `(d) Rook — colour cell (r, c) by ((c − r + n) mod n) + 1. This is a cyclic Latin square, so each row and each column contains all n colours exactly once: rooks in the same row or column never match. A full row is a clique of size n, so n colours are minimal.`,
      n === 5
        ? 'The output matches the Java sample exactly for n = 5.'
        : `Translation note: the Java program hardcodes n = 5. Here n = ${n} is used in every formula, the labels and the Latin square; for n = 5 the output is identical to the original.`,
    ],
    javaOutput,
  };
}

export const p24: PuzzleLogic<P24Draft, P24Input> = {
  defaultDraft: { n: 5 },
  presets: [
    { label: 'Java sample (n = 5)', draft: { n: 5 } },
    { label: 'Smallest special case (n = 2 → knight 1)', draft: { n: 2 } },
    { label: 'Larger board (n = 8)', draft: { n: 8 } },
  ],
  parse,
  solve,
};
