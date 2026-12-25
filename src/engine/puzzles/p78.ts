// Book puzzle 78 — Straight Tromino Tiling
// An n×n square, n > 3, can always be tiled by straight 3×1 trominoes plus one
// 1×1 monomino (n not divisible by 3), or by trominoes alone (3 | n).
//   n = 3k        : split into k horizontal 3-row bands, fill each band row by
//                   row with horizontal trominoes? Simpler: each 3×3 block is
//                   tiled by 3 horizontal trominoes per row; fill the whole
//                   square row by row with horizontal trominoes (n multiple 3).
//   n = 4+3k      : 4×4 corner with monomino at (0,0) and 5 trominoes:
//                   H(0,1)(0,2)(0,3), H(1,0)(1,1)(1,2), V(1,3)(2,3)(3,3),
//                   H(2,0)(2,1)(2,2), H(3,0)(3,1)(3,2);
//                   remaining 4×3k strip to the right tiled by horizontal
//                   trominoes (rows 0..3, 3-column blocks);
//                   remaining 3k×n strip below tiled by vertical trominoes
//                   (each column split into height-3 blocks). For k = 0 the
//                   strips are empty.
//   n = 5+3k      : 5×5 corner with monomino at (2,2) and 8 trominoes:
//                   H(0,0)(0,1)(0,2), V(0,3)(1,3)(2,3), V(0,4)(1,4)(2,4),
//                   H(1,0)(1,1)(1,2), V(2,0)(3,0)(4,0), V(2,1)(3,1)(4,1),
//                   H(3,2)(3,3)(3,4), H(4,2)(4,3)(4,4);
//                   remaining 5×3k strip to the right tiled per 3-column block:
//                   H on rows 0 and 1, V in each of the 3 columns on rows 2..4;
//                   remaining 3k×n strip below tiled by vertical trominoes.
import type { PuzzleLogic } from '../types';
import type { GridCell, ViewSpec } from '../bookView';
import { reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P78Draft = { n: number };
export type P78Input = { n: number };

type Tile = { cells: [number, number][]; mono?: boolean };

function parse(draft: P78Draft): P78Input {
  return { n: reqInt(draft.n, 'board size n', 3, 12) };
}

const H = (r: number, c: number): [number, number][] => [[r, c], [r, c + 1], [r, c + 2]];
const V = (r: number, c: number): [number, number][] => [[r, c], [r + 1, c], [r + 2, c]];

function buildTiles(n: number): Tile[] {
  const tiles: Tile[] = [];
  const mod = n % 3;
  if (mod === 0) {
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c += 3) tiles.push({ cells: H(r, c) });
    return tiles;
  }
  if (mod === 1) {
    tiles.push({ cells: [[0, 0]], mono: true });
    tiles.push({ cells: H(0, 1) }, { cells: H(1, 0) }, { cells: V(1, 3) }, { cells: H(2, 0) }, { cells: H(3, 0) });
    // 4 × 3k strip to the right of the 4×4 corner.
    for (let r = 0; r < 4; r++) for (let c = 4; c < n; c += 3) tiles.push({ cells: H(r, c) });
    // 3k × n strip below the 4×4 corner.
    for (let r = 4; r < n; r += 3) for (let c = 0; c < n; c++) tiles.push({ cells: V(r, c) });
    return tiles;
  }
  // mod === 2: n = 5 + 3k
  tiles.push({ cells: [[2, 2]], mono: true });
  tiles.push(
    { cells: H(0, 0) }, { cells: V(0, 3) }, { cells: V(0, 4) }, { cells: H(1, 0) },
    { cells: V(2, 0) }, { cells: V(2, 1) }, { cells: H(3, 2) }, { cells: H(4, 2) },
  );
  // 5 × 3k strip to the right of the 5×5 corner.
  for (let c = 5; c < n; c += 3) {
    tiles.push({ cells: H(0, c) }, { cells: H(1, c) });
    for (let j = 0; j < 3; j++) tiles.push({ cells: V(2, c + j) });
  }
  // 3k × n strip below the 5×5 corner.
  for (let r = 5; r < n; r += 3) for (let c = 0; c < n; c++) tiles.push({ cells: V(r, c) });
  return tiles;
}

const TILE_TONES = ['acid', 'sky', 'amber', 'violet', 'teal', 'rose'] as const;

function boardView(n: number, tiles: Tile[], placedCount: number, lastTile: number, label: string, note: string): ViewSpec {
  const owner: Record<string, number> = {};
  tiles.slice(0, placedCount).forEach((t, i) => t.cells.forEach(([r, c]) => (owner[`${r},${c}`] = i)));
  const cells: GridCell[][] = [];
  for (let r = 0; r < n; r++) {
    const row: GridCell[] = [];
    for (let c = 0; c < n; c++) {
      const idx = owner[`${r},${c}`];
      if (idx === undefined) row.push('');
      else if (tiles[idx].mono) row.push({ text: '■', sub: 'mono', tone: 'amber', ring: idx === lastTile });
      else row.push({ text: `${idx + 1}`, tone: TILE_TONES[idx % TILE_TONES.length], ring: idx === lastTile });
    }
    cells.push(row);
  }
  const covered = Object.keys(owner).length;
  return {
    kind: 'grid',
    label,
    cells,
    cellSize: n > 9 ? 'xs' : n > 6 ? 'sm' : 'md',
    stats: [
      { label: 'Tiles placed', value: `${placedCount} / ${tiles.length}` },
      { label: 'Cells covered', value: `${covered} / ${n * n}` },
      { label: 'Monominoes', value: tiles.filter((t) => t.mono).length },
      { label: 'Straight trominoes', value: tiles.filter((t) => !t.mono).length },
    ],
    note,
  };
}

function solve(input: P78Input) {
  const n = input.n;
  const tr = new BookTrace();
  const tiles = buildTiles(n);
  const mod = n % 3;
  const monoCount = mod === 0 ? 0 : 1;
  const target = Math.floor((n * n - monoCount) / 3);

  tr.push(
    `Plan for n = ${n} (n mod 3 = ${mod})`,
    {
      kind: 'numbers',
      label: 'Tiling plan',
      items: [
        { value: n, label: 'board n × n', tone: 'sky' },
        { value: mod === 0 ? 'trominoes only' : `1 monomino + ${target} trominoes`, label: 'pieces needed', tone: 'acid' },
        { value: mod === 1 ? '4×4 corner + strips' : mod === 2 ? '5×5 corner + strips' : 'row sweeps', label: 'construction', tone: 'violet' },
      ],
      stats: [
        { label: 'n', value: n },
        { label: 'Cells n²', value: n * n },
        { label: 'n mod 3', value: mod },
        { label: 'Trominoes (cells / 3)', value: target },
      ],
      note: mod === 0
        ? 'n is divisible by 3: every row has length n divisible by 3 and can be swept with horizontal trominoes, no monomino needed.'
        : mod === 1
          ? 'n = 4 + 3k: tile a 4×4 corner with a monomino in its corner, a 4×3k rectangle on its right with horizontal trominoes (width 3k), and the 3k×n rectangle below with vertical trominoes (height 3k).'
          : 'n = 5 + 3k: tile a 5×5 corner with a central monomino, a 5×3k rectangle on its right in 3-column blocks (two horizontal trominoes on rows 0–1 plus three vertical trominoes on rows 2–4), and the 3k×n rectangle below with vertical trominoes.',
    },
    `Board is ${n} × ${n} = ${n * n} cells; ${monoCount} monomino plus ${target} straight trominoes. n mod 3 = ${mod}.`,
    true,
  );

  // Place one tile per frame; when there are many tiles, only key frames are large enough but frame count ≤ ~48 for n ≤ 12.
  for (let i = 0; i < tiles.length; i++) {
    const t = tiles[i];
    const cellsText = t.cells.map(([r, c]) => `(${r},${c})`).join(' ');
    const isLast = i === tiles.length - 1;
    tr.push(
      t.mono
        ? `Place monomino at (${t.cells[0][0]},${t.cells[0][1]})`
        : `Place ${t.cells[0][0] === t.cells[1][0] ? 'horizontal' : 'vertical'} tromino #${i + 1} on ${cellsText}`,
      boardView(n, tiles, i + 1, i, `Placed ${i + 1} of ${tiles.length} pieces`, t.mono
        ? `The single 1×1 monomino at (${t.cells[0][0]},${t.cells[0][1]}).`
        : `Straight ${t.cells[0][0] === t.cells[1][0] ? 'horizontal' : 'vertical'} 3×1 tromino covering ${cellsText}. Same-colour indices mark cells belonging to the same tile.`),
      t.mono
        ? `Monomino at (${t.cells[0][0]}, ${t.cells[0][1]}).`
        : `${t.cells[0][0] === t.cells[1][0] ? 'H' : 'V'} tromino at ${cellsText}.`,
      isLast,
    );
  }

  // Independent verification: coverage, shape, one monomino.
  const cover = Array.from({ length: n }, () => Array(n).fill(0));
  let shapeOk = true, monoOk = 0;
  for (const t of tiles) {
    if (t.mono) {
      monoOk++;
      if (t.cells.length !== 1) shapeOk = false;
    } else {
      const [a, b, c] = t.cells;
      const horiz = a[0] === b[0] && b[0] === c[0] && b[1] === a[1] + 1 && c[1] === b[1] + 1;
      const vert = a[1] === b[1] && b[1] === c[1] && b[0] === a[0] + 1 && c[0] === b[0] + 1;
      if (!horiz && !vert) shapeOk = false;
    }
    for (const [r, c] of t.cells) {
      if (r < 0 || r >= n || c < 0 || c >= n) shapeOk = false;
      else cover[r][c]++;
    }
  }
  const allCoveredOnce = cover.flat().every((x) => x === 1);
  const covered = cover.flat().filter((x) => x === 1).length;
  const trominoCount = tiles.filter((t) => !t.mono).length;
  const monoActual = tiles.filter((t) => t.mono).length;

  tr.push(
    `Tiling verified: all ${n * n} cells covered exactly once by ${trominoCount} straight trominoes${monoActual ? ' + 1 monomino' : ''}`,
    {
      kind: 'numbers',
      label: `Verified ${n} × ${n} tiling`,
      items: [
        { value: trominoCount, label: 'straight 3×1 trominoes', tone: 'acid' },
        { value: monoActual, label: 'monomino', tone: 'amber' },
        { value: covered, label: `cells covered / ${n * n}`, tone: 'sky' },
        { value: 3 * trominoCount + monoActual, label: 'area check', tone: 'violet' },
      ],
      stats: [
        { label: 'Every cell covered exactly once', value: allCoveredOnce ? 'yes' : 'no' },
        { label: 'Every tile is straight 3×1 (or 1×1 monomino)', value: shapeOk ? 'yes' : 'no' },
        { label: 'Monomino count', value: monoActual },
        { label: 'Required monomino count', value: monoCount },
      ],
      note: monoCount === 0
        ? 'n is divisible by 3 and the square is tiled with straight trominoes alone.'
        : 'Exactly one monomino is used; the rest of the board is tiled by straight trominoes.',
    },
    `Coverage array has every cell visited exactly once (${covered}/${n * n}); every non-monomino tile is a horizontal or vertical run of 3 consecutive cells; ${monoActual} monomino = ${monoCount} required.`,
    true,
  );

  return bookResult(tr, {
    answer: monoCount === 0
      ? `Yes — tile the ${n}×${n} board with ${trominoCount} straight trominoes (no monomino needed)`
      : `Yes — tile the ${n}×${n} board with ${trominoCount} straight trominoes and 1 monomino`,
    answerLabel: 'Can the board be tiled?',
    summary: mod === 0
      ? `n = ${n} is divisible by 3. Sweeping each row with horizontal straight trominoes tiles the board with ${trominoCount} pieces and no monomino.`
      : `n = ${n} ≡ ${mod} (mod 3). For n = 3k + 1 tile a 4×4 corner with a monomino plus 5 trominoes, then strips 4×3k and 3k×n trivially; for n = 3k + 2 use the 5×5 corner with its central monomino and 8 trominoes plus strips 5×3k and 3k×n. Here that gives ${trominoCount} straight trominoes and 1 monomino, covering every cell exactly once.`,
    checks: [
      check('n > 3 (or n divisible by 3)', `${n}`, n > 3 || n % 3 === 0),
      check('All n² cells covered exactly once', `${covered} / ${n * n}`, allCoveredOnce && covered === n * n),
      check('Every tile is a straight 3×1 tromino or the 1×1 monomino', `${trominoCount} trominoes, ${monoActual} monomino`, shapeOk && monoActual === monoCount),
      check('Monomino used iff 3 ∤ n', `${monoActual} (n mod 3 = ${mod})`, monoActual === monoCount),
      check('Area check 3·trominoes + monomino = n²', `${3 * trominoCount} + ${monoActual} = ${3 * trominoCount + monoActual} = ${n * n}`, 3 * trominoCount + monoActual === n * n),
      check('Tromino count equals required number', `${trominoCount} = ${target}`, trominoCount === target),
    ],
    metrics: [
      { label: 'Board n × n', value: `${n} × ${n}` },
      { label: 'n mod 3', value: mod },
      { label: 'Straight trominoes', value: trominoCount },
      { label: 'Monominoes', value: monoActual },
      { label: 'Cells covered', value: `${covered} / ${n * n}` },
      { label: 'Construction', value: mod === 0 ? 'row sweeps' : mod === 1 ? '4×4 corner + strips' : '5×5 corner + strips' },
    ],
    explanation: [
      'A straight tromino covers exactly 3 cells, a monomino 1. Area alone forces the count: with no monomino, n² must be divisible by 3, i.e. 3 | n; with one monomino, n² − 1 = (n−1)(n+1) is divisible by 3 exactly when n ≡ ±1 (mod 3), i.e. when 3 ∤ n. The construction below shows these necessary counts are always achievable for n > 3.',
      'Case 3 | n: each row has length n = 3k, so tile each row with k horizontal trominoes starting at columns 0, 3, 6, …. No monomino is needed.',
      'Case n = 4 + 3k (k ≥ 0): split the board into a 4×4 upper-left corner, a 4×3k rectangle to its right, and a 3k×n rectangle below (either strip is empty when k = 0). In the 4×4 corner put the monomino at a corner, say (0,0). The remaining 15 cells are covered by H(0,1), H(1,0), V(1,3), H(2,0), H(3,0). In the right strip each row has width 3k, so sweep it with horizontal trominoes; in the bottom strip every column has height 3k, so fill it with vertical trominoes in blocks of 3 rows.',
      'Why the 4×4 corner needs its monomino at a corner: colour or counting arguments show the central four cells cannot host it; the book figure places it at a corner and the five trominoes above form a valid cover.',
      'Case n = 5 + 3k (k ≥ 0): split into a 5×5 upper-left corner, a 5×3k rectangle to its right, and a 3k×n rectangle below. The 5×5 corner minus the central cell (2,2) is tiled by eight trominoes: top-left H(0,0), right verticals V(0,3) and V(0,4), middle-left H(1,0), lower-left verticals V(2,0) and V(2,1), and lower-right H(3,2), H(4,2). For each 3-column block of the right strip (rows 0..4, columns c..c+2) put horizontal trominoes on rows 0 and 1 and vertical trominoes on each of the three columns covering rows 2,3,4 — 5 tiles for 15 cells. The bottom strip has height 3k, so fill every column with vertical trominoes.',
      'Both constructions partition the board into disjoint sub-rectangles, so no cell is overlapped; the trace additionally recomputes a coverage array to verify every cell is covered exactly once and every tile has the right shape.',
      `For n = ${n} (n mod 3 = ${mod}): ${trominoCount} trominoes${monoActual ? ' plus one monomino' : ''}, covering ${covered} cells.`,
      'Complexity: the number of tiles is about n²/3, so generating and drawing the tiling takes O(n²) time and memory.',
    ],
    javaOutput: [
      `  n = ${n} (n mod 3 = ${mod})`,
      ...tiles.map((t, i) => `  tile ${i + 1}: ${t.mono ? 'monomino' : t.cells[0][0] === t.cells[1][0] ? 'H-tromino' : 'V-tromino'} ${t.cells.map(([r, c]) => `(${r},${c})`).join(' ')}`),
      `  trominoes = ${trominoCount}, monomino = ${monoActual}, covered = ${covered}/${n * n}, valid = ${allCoveredOnce && shapeOk}`,
    ].join('\n'),
  });
}

export const p78: PuzzleLogic<P78Draft, P78Input> = {
  defaultDraft: { n: 5 },
  presets: [
    { label: 'Book 5×5 corner case (n = 5 → 8 + 1)', draft: { n: 5 } },
    { label: 'Divisible by 3 (n = 6 → 12 trominoes)', draft: { n: 6 } },
    { label: 'Book 4×4 corner (n = 4 → 5 + 1)', draft: { n: 4 } },
    { label: 'n = 7 (4 + 3 strip case)', draft: { n: 7 } },
    { label: 'n = 8 (5 + 3 strip case)', draft: { n: 8 } },
    { label: 'n = 9 (divisible by 3)', draft: { n: 9 } },
  ],
  parse,
  solve,
};
