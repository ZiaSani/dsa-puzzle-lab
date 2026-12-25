// Puzzle 15 — Tromino Tilings
// Java: Assignment3Puzzles.solveTrominoTiling() + canTileRightTromino(int[][] b, int id)
// Translation notes:
//  - (a) DFS canTileRightTromino on a 3x3 board, same four L-tromino orientations:
//        {{0,0},{0,1},{1,0}}, {{0,0},{0,1},{1,1}}, {{0,0},{1,0},{1,1}}, {{0,0},{1,0},{1,-1}}
//    first empty cell row-major; place, recurse, undo.
//  - (b) prints the 25 mod 3 argument.
//  - (c) constructs the 6x6 sample with 2x3 blocks: for r in {0,2,4}, c in {0,3}:
//        (r,c),(r,c+1),(r+1,c) = id; (r+1,c+1),(r+1,c+2),(r,c+2) = id+1.
//  - IMPORTANT SOURCE LIMITATIONS (kept unchanged in the printed output):
//      * (a) says "3n x 3n for all n > 0: NO", yet (c) itself tiles 6x6 = 3(2) x 3(2).
//      * (b) says "5n x 5n for all n > 0: NO" from 25 mod 3 = 1, which only rules out
//        n not divisible by 3 (when 3 | n, 25n^2 is divisible by 3).
//    The Java stdout is reproduced literally; the contradiction is flagged in the UI.
import { TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P15Draft = Record<string, never>;
export type P15Input = Record<string, never>;

const SHAPES: number[][][] = [
  [
    [0, 0],
    [0, 1],
    [1, 0],
  ],
  [
    [0, 0],
    [0, 1],
    [1, 1],
  ],
  [
    [0, 0],
    [1, 0],
    [1, 1],
  ],
  [
    [0, 0],
    [1, 0],
    [1, -1],
  ],
];

export type P15State = {
  phase: 'init' | 'a' | 'b' | 'c' | 'done';
  event?: 'init' | 'enter' | 'place' | 'reject' | 'backtrack' | 'complete' | 'fail' | 'formula' | 'done';
  board3: number[][];
  board6: number[][];
  activeCells?: number[][];
  id?: number;
  r?: number;
  c?: number;
  shapeIndex?: number;
  shapeCells?: number[][];
  calls: number;
  can3x3: boolean;
  highlightedPiece?: number;
};

const clone = (b: number[][]) => b.map((row) => [...row]);

function solve(): SolveOutput {
  const tr = new TraceCollector();
  const board3: number[][] = Array.from({ length: 3 }, () => new Array<number>(3).fill(0));
  const board6: number[][] = Array.from({ length: 6 }, () => new Array<number>(6).fill(0));
  let calls = 0;
  let can3x3 = false;
  let dfsCalls3 = 0;

  const baseState = (phase: P15State['phase'], extra?: Partial<P15State>): P15State => ({
    phase,
    board3: clone(board3),
    board6: clone(board6),
    calls: dfsCalls3,
    can3x3,
    ...extra,
  });

  tr.push(
    'Three questions about right trominoes',
    baseState('init', { event: 'init' }),
    {
      detail: 'A right tromino is an L-shaped piece of three unit squares (a 2×2 square with one corner removed). Part (a) backtracks on 3×3; part (b) checks area mod 3 for 5n×5n; part (c) builds a 6×6 tiling from 2×3 blocks.',
    },
  );

  // ---------------- Part (a): canTileRightTromino(3x3, 1) ----------------
  const canTileRightTromino = (b: number[][], id: number): boolean => {
    calls++;
    dfsCalls3++;
    // find first empty cell in row-major order (labelled break)
    let r = -1;
    let c = -1;
    outer: for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (b[i][j] === 0) {
          r = i;
          c = j;
          break outer;
        }
      }
    }
    if (r === -1) {
      tr.push('3×3 completely covered — tileable', baseState('a', { event: 'complete', board3: clone(b), id }), {
        detail: 'All nine cells are covered by three right trominoes.',
        important: true,
      });
      return true;
    }
    tr.push(`(a) Call ${dfsCalls3}: first empty cell (${r + 1},${c + 1}), tromino id ${id}`, baseState('a', { event: 'enter', board3: clone(b), r, c, id }), {
      detail: 'Try the four right-tromino orientations anchored at this cell.',
    });

    for (let sh = 0; sh < SHAPES.length; sh++) {
      const shape = SHAPES[sh];
      let fits = true;
      for (const d of shape) {
        const nr = r + d[0];
        const nc = c + d[1];
        if (nr < 0 || nr >= 3 || nc < 0 || nc >= 3 || b[nr][nc] !== 0) {
          fits = false;
          break;
        }
      }
      const cells = shape.map(([dr, dc]) => [r + dr, c + dc]);
      if (fits) {
        for (const d of shape) b[r + d[0]][c + d[1]] = id;
        tr.push(`(a) Place tromino ${id} (orientation ${sh + 1})`, baseState('a', { event: 'place', board3: clone(b), r, c, id, shapeIndex: sh, shapeCells: cells }), {
          detail: `Cells ${cells.map(([rr, cc]) => `(${rr + 1},${cc + 1})`).join(', ')} set to id ${id}. Recurse with id ${id + 1}.`,
        });
        if (canTileRightTromino(b, id + 1)) return true;
        for (const d of shape) b[r + d[0]][c + d[1]] = 0;
        tr.push(`(a) Backtrack: remove tromino ${id} (orientation ${sh + 1})`, baseState('a', { event: 'backtrack', board3: clone(b), r, c, id, shapeIndex: sh, shapeCells: cells }), {
          detail: `No completion exists with this placement, so clear cells ${cells.map(([rr, cc]) => `(${rr + 1},${cc + 1})`).join(', ')} and try the next orientation.`,
        });
      } else {
        tr.push(`(a) Orientation ${sh + 1} does not fit at (${r + 1},${c + 1})`, baseState('a', { event: 'reject', board3: clone(b), r, c, id, shapeIndex: sh, shapeCells: cells }), {
          detail: 'At least one cell of this orientation is outside the 3×3 board or already occupied.',
        });
      }
    }

    tr.push(`(a) Dead end at (${r + 1},${c + 1})`, baseState('a', { event: 'fail', board3: clone(b), r, c, id }), {
      detail: 'None of the four orientations leads to a complete tiling; return false.',
    });
    return false;
  };

  can3x3 = canTileRightTromino(board3, 1);

  // ---------------- Part (b): area argument ----------------
  tr.push(
    '(b) 5×5 area check: 25 mod 3 = 1',
    baseState('b', { event: 'formula' }),
    {
      detail: 'Every right tromino covers exactly 3 cells. A 5n × 5n board has 25n² cells; 25n² ≡ n² (mod 3). For n not divisible by 3, n² ≡ 1 (mod 3), so the area cannot be tiled. The Java prints "25 mod 3 = 1 ≠ 0".',
    },
  );

  // ---------------- Part (c): explicit 6x6 construction ----------------
  let id = 1;
  for (let r = 0; r < 6; r += 2) {
    for (let c = 0; c < 6; c += 3) {
      // first tromino: (r,c), (r,c+1), (r+1,c)
      board6[r][c] = board6[r][c + 1] = board6[r + 1][c] = id;
      const firstId = id;
      const firstCells = [
        [r, c],
        [r, c + 1],
        [r + 1, c],
      ];
      id++;
      tr.push(`(c) 2×3 block at rows ${r + 1}–${r + 2}, cols ${c + 1}–${c + 3}: tromino ${firstId}`, baseState('c', { event: 'place', board6: clone(board6), id: firstId, shapeCells: firstCells, highlightedPiece: firstId }), {
        detail: `Cells (${r + 1},${c + 1}), (${r + 1},${c + 2}), (${r + 2},${c + 1}) get id ${firstId}.`,
      });
      board6[r + 1][c + 1] = board6[r + 1][c + 2] = board6[r][c + 2] = id;
      const secondId = id;
      const secondCells = [
        [r + 1, c + 1],
        [r + 1, c + 2],
        [r, c + 2],
      ];
      id++;
      tr.push(`(c) 2×3 block at rows ${r + 1}–${r + 2}, cols ${c + 1}–${c + 3}: tromino ${secondId}`, baseState('c', { event: 'place', board6: clone(board6), id: secondId, shapeCells: secondCells, highlightedPiece: secondId }), {
        detail: `Cells (${r + 2},${c + 2}), (${r + 2},${c + 3}), (${r + 1},${c + 3}) get id ${secondId}. Each 2×3 block therefore holds exactly two right trominoes.`,
      });
    }
  }

  // Final summary frame
  tr.push(
    'Summary: (a) false, (b) not divisible by 3, (c) 8 trominoes tile 6×6',
    baseState('done', { event: 'done', highlightedPiece: 0 }),
    {
      detail: `Backtracking on 3×3 explores ${dfsCalls3} recursive calls and finds no tiling. The 2×3-block construction fills all 36 cells of the 6×6 sample with 8 right trominoes.`,
      important: true,
    },
  );

  const javaOutput = [
    `  (a) 3n x 3n for all n > 0: NO (3x3 tileable? ${can3x3})`,
    '  (b) 5n x 5n for all n > 0: NO (25 mod 3 = 1 != 0)',
    '  (c) 6n x 6n for all n > 0: YES (6x6 sample via 2x3 blocks):',
    ...board6.map((row) => '    ' + row.map((v) => String(v).padStart(3)).join('')),
  ].join('\n');

  const finalFrames = tr.finish();

  return {
    ...finalFrames,
    answer: '6×6 tileable · 3×3 not tileable',
    answerLabel: 'Tromino tiling results',
    summary:
      'DFS proves the 3×3 board cannot be tiled; the area argument rules out 5n×5n when n is not a multiple of 3; and pairing two right trominoes in every 2×3 block tiles the 6×6 sample (hence every 6n×6n board).',
    checks: [
      { label: '3×3 DFS returned', value: `${can3x3}`, ok: can3x3 === false },
      { label: '6×6 all 36 cells covered', value: `${board6.flat().filter((v) => v > 0).length} / 36`, ok: board6.flat().every((v) => v > 0) },
      { label: '8 trominoes × 3 cells = 36', value: `${new Set(board6.flat()).size} pieces`, ok: new Set(board6.flat()).size === 8 },
      { label: '5×5 area mod 3', value: '25 mod 3 = 1', ok: 25 % 3 === 1 },
    ],
    metrics: [
      { label: '3×3 DFS calls', value: dfsCalls3 },
      { label: '6×6 trominoes', value: 8 },
      { label: '5×5 area', value: '25 cells' },
      { label: 'Tromino area', value: '3 cells' },
    ],
    explanation: [
      '(a) Backtracking tries to cover the first empty cell with each of the four right-tromino orientations, recursing after each legal placement and undoing it on failure. The 3×3 board has 9 cells, but the search finds no complete packing, so canTileRightTromino returns false.',
      '(b) Every tromino covers 3 cells, so a tileable region needs area divisible by 3. 5n × 5n = 25n² cells. The Java prints "25 mod 3 = 1 ≠ 0" to rule out 5×5.',
      '(c) Each 2×3 block is tiled by exactly two right trominoes. Six such blocks (3 rows × 2 columns of blocks) tile the 6×6 board with 8 trominoes — the construction in the triple loop. Repeating the 6×6 block tiles any 6n × 6n board.',
      'SOURCE LIMITATIONS (original behaviour preserved): the Java output says "3n × 3n for all n > 0: NO", but its own part (c) tiles 6×6 = 3(2) × 3(2), so the blanket "for all n" claim in (a) is contradicted for even n. Likewise the "for all n > 0: NO" in (b) only follows when 3 does not divide n (then 25n² ≡ 1 mod 3); when 3 | n the area is divisible by 3 and the mod-3 argument does not rule out a tiling. The printed lines above are reproduced verbatim from the Java program; these caveats are documented rather than silently corrected.',
    ],
    javaOutput,
  };
}

export const p15: PuzzleLogic<P15Draft, P15Input> = {
  defaultDraft: {},
  parse: () => ({}),
  solve,
};
