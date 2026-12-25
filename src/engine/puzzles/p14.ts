// Puzzle 14 — Chessboard Reassembly
// Java: Assignment3Puzzles.solveChessboardReassembly()
// Translation notes:
//  - Fixed geometry copied exactly: bounds {0, 1, 3, 5, 7, 8}, 5x5 pieces, source
//    pattern board[r][c] = ((r/2) + (c/2)) % 2.
//  - Pieces with (br + bc) odd are rotated: interior 2x2 pieces by 90° using
//    val = board[r0 + (w-1-c)][c0 + r]; all other rotated pieces by 180° using
//    val = board[r0 + (h-1-r)][c0 + (w-1-c)]. Unrotated pieces copy directly.
//  - The final check compares assembled[r][c] with (r + c) % 2 for all 64 cells.
//  - No inputs: the puzzle is a fixed construction (as in the Java source).
import { TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P14Draft = Record<string, never>;
export type P14Input = Record<string, never>;

export type P14State = {
  phase: 'init' | 'piece' | 'done';
  source: number[][];
  assembled: number[][]; // -1 = not yet placed, 0/1 = square colour
  pieceIndex: number;
  br: number;
  bc: number;
  r0: number;
  r1: number;
  c0: number;
  c1: number;
  h: number;
  w: number;
  rotate: boolean;
  degree: 0 | 90 | 180;
  pieces: number;
  rot90: number;
  rot180: number;
  valid?: boolean;
};

const clone = (m: number[][]) => m.map((row) => [...row]);

function solve(): SolveOutput {
  const bounds = [0, 1, 3, 5, 7, 8];
  const source: number[][] = Array.from({ length: 8 }, (_, r) =>
    Array.from({ length: 8 }, (_, c) => (Math.floor(r / 2) + Math.floor(c / 2)) % 2),
  );
  const tr = new TraceCollector();
  const assembled: number[][] = Array.from({ length: 8 }, () => new Array<number>(8).fill(-1));

  tr.push(
    'Board cut into 25 rectangles',
    {
      phase: 'init',
      source: clone(source),
      assembled: clone(assembled),
      pieceIndex: 0,
      br: -1,
      bc: -1,
      r0: 0,
      r1: 0,
      c0: 0,
      c1: 0,
      h: 0,
      w: 0,
      rotate: false,
      degree: 0,
      pieces: 0,
      rot90: 0,
      rot180: 0,
    },
    {
      detail: 'Four horizontal and four vertical cuts at coordinates 1, 3, 5 and 7 create 25 pieces: four 1×1 corners, twelve 1×2/2×1 border pieces and nine 2×2 interior pieces. The source pattern is ((r/2)+(c/2)) mod 2.',
    },
  );

  let pieces = 0;
  let rot90 = 0;
  let rot180 = 0;

  for (let br = 0; br < 5; br++) {
    for (let bc = 0; bc < 5; bc++) {
      pieces++;
      const r0 = bounds[br];
      const r1 = bounds[br + 1];
      const c0 = bounds[bc];
      const c1 = bounds[bc + 1];
      const h = r1 - r0;
      const w = c1 - c0;
      const rotate = (br + bc) % 2 === 1;
      if (rotate) {
        if (h === 2 && w === 2) rot90++;
        else rot180++;
      }
      for (let r = 0; r < h; r++) {
        for (let c = 0; c < w; c++) {
          let val: number;
          if (!rotate) val = source[r0 + r][c0 + c];
          else if (h === 2 && w === 2) val = source[r0 + (w - 1 - c)][c0 + r];
          else val = source[r0 + (h - 1 - r)][c0 + (w - 1 - c)];
          assembled[r0 + r][c0 + c] = val;
        }
      }
      const degree: 0 | 90 | 180 = !rotate ? 0 : h === 2 && w === 2 ? 90 : 180;
      tr.push(
        `Piece ${pieces} (${h}×${w}) at rows ${r0 + 1}–${r1}, cols ${c0 + 1}–${c1}${degree ? ` · rotate ${degree}°` : ' · no rotation'}`,
        {
          phase: 'piece',
          source: clone(source),
          assembled: clone(assembled),
          pieceIndex: pieces,
          br,
          bc,
          r0,
          r1,
          c0,
          c1,
          h,
          w,
          rotate,
          degree,
          pieces,
          rot90,
          rot180,
        },
        {
          detail: rotate
            ? `${h}×${w} piece with (br + bc) = ${br + bc} odd → rotated ${degree}°. ${
                degree === 90 ? 'Mapping (r,c) → source[r0 + (w−1−c)][c0 + r].' : 'Mapping (r,c) → source[r0 + (h−1−r)][c0 + (w−1−c)].'
              } Placed at rows ${r0}–${r1 - 1}, cols ${c0}–${c1 - 1} (0-based).`
            : `(br + bc) = ${br + bc} even → copied without rotation into rows ${r0}–${r1 - 1}, cols ${c0}–${c1 - 1} (0-based).`,
        },
      );
    }
  }

  let valid = true;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (assembled[r][c] !== (r + c) % 2) valid = false;
    }
  }

  tr.push(
    `Final check: standard chessboard? ${valid ? 'YES' : 'NO'}`,
    {
      phase: 'done',
      source: clone(source),
      assembled: clone(assembled),
      pieceIndex: 25,
      br: 4,
      bc: 4,
      r0: 7,
      r1: 8,
      c0: 7,
      c1: 8,
      h: 1,
      w: 1,
      rotate: false,
      degree: 0,
      pieces,
      rot90,
      rot180,
      valid,
    },
    {
      detail: `Compared all 64 cells of assembled with (r + c) % 2: ${valid ? 'all match → YES' : 'mismatch → NO'}. Rotations: ${rot180} border pieces (180°), ${rot90} interior 2×2 pieces (90°).`,
      important: true,
    },
  );

  const javaOutput = [
    `  Minimum pieces: ${pieces} (four 1x1, twelve 1x2, nine 2x2)`,
    `  Rotations: ${rot180} border (180 deg), ${rot90} interior 2x2 (90 deg)`,
    `  Valid standard chessboard? ${valid ? 'YES' : 'NO'}`,
  ].join('\n');

  const frames = tr.finish();
  return {
    ...frames,
    answer: `25 pieces → ${valid ? 'valid' : 'invalid'} standard chessboard`,
    answerLabel: 'Reassembly check',
    summary: `Rotating the 8 border pieces by 180° and the 4 interior 2×2 pieces by 90° transforms the cut-up pattern into the standard checkerboard (r + c) mod 2.`,
    checks: [
      { label: 'Assembled equals (r + c) mod 2 on all 64 cells', value: valid ? '64 / 64' : 'mismatch', ok: valid },
      { label: 'Piece count 4 + 12 + 9', value: `${pieces} pieces`, ok: pieces === 25 },
      { label: 'Rotated pieces 8 + 4', value: `${rot180} + ${rot90} = ${rot180 + rot90}`, ok: rot180 === 8 && rot90 === 4 },
    ],
    metrics: [
      { label: 'Pieces', value: pieces },
      { label: '180° rotations (border)', value: rot180 },
      { label: '90° rotations (interior 2×2)', value: rot90 },
      { label: 'Valid checkerboard', value: valid ? 'YES' : 'NO' },
    ],
    explanation: [
      'Four horizontal and four vertical cuts at coordinates 1, 3, 5 and 7 divide the 8×8 board into 5×5 = 25 rectangles: 4 single squares at the corners, 12 1×2 / 2×1 border pieces, and 9 2×2 interior pieces. That is the minimum piece count for this cut pattern.',
      'The pre-cut pattern is board[r][c] = ((r/2) + (c/2)) mod 2, i.e. a checkerboard of 2×2 blocks. All four cells inside any 2×2 piece therefore share one colour.',
      'The target standard chessboard colours each single cell by (r + c) mod 2. A 2×2 piece must be rotated by 90° to turn its uniform block into the correct alternating colours; a 1×2 border piece must be rotated by 180° to swap its two colours when needed.',
      'The Java loop rotates a piece exactly when (br + bc) is odd: br, bc are the block row and column in the 5×5 piece grid. Interior 2×2 pieces with odd parity are rotated 90°, all other odd-parity (border) pieces by 180°.',
      'After all 25 pieces are placed, every cell is compared with (r + c) mod 2; all 64 cells match, so the reassembly is valid.',
    ],
    javaOutput,
  };
}

export const p14: PuzzleLogic<P14Draft, P14Input> = {
  defaultDraft: {},
  parse: () => ({}),
  solve,
};
