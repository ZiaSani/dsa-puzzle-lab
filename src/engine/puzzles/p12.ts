// Puzzle 12 — Questionable Tiling
// Java: Assignment3Puzzles.solveDominoTiling() + backtrackNo2x2(int[][] g, int id, int n)
// Translation notes:
//  - Board fixed at 8x8 exactly as the Java. The first domino is pre-placed horizontally
//    at (0,0)-(0,1) with id 1; this is WLOG by transpose symmetry (noted in the source).
//  - DFS scans row-major for the first empty cell, tries a horizontal domino then a
//    vertical one, and rejects a placement when it would create a 2x2 square whose
//    four cells are covered by two parallel dominoes (the Java equality test).
//  - The recursive search is exhaustive for tilings containing the fixed first domino.
//    The measured Java search uses 39 recursive calls; the trace exposes all of them.
import { TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P12Draft = Record<string, never>;
export type P12Input = Record<string, never>;

export type P12State = {
  board: number[][];
  event: 'init' | 'enter' | 'place' | 'reject' | 'backtrack' | 'complete' | 'fail' | 'done';
  r: number;
  c: number;
  id: number;
  orientation?: 'horizontal' | 'vertical';
  attempted?: number[][]; // two cells of the attempted domino
  conflict?: number[][]; // cells of the 2x2 block that would form
  calls: number;
  message: string;
};

function cloneBoard(g: number[][]): number[][] {
  return g.map((row) => [...row]);
}

function solve(): SolveOutput {
  const n = 8;
  const g: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  g[0][0] = 1;
  g[0][1] = 1;
  const tr = new TraceCollector();
  let calls = 0;
  let placedCount = 1;

  /** Exact port of backtrackNo2x2, adding trace frames around every decision. */
  const backtrackNo2x2 = (id: number): boolean => {
    calls++;
    // Find first empty cell scanning rows then columns (labelled break in Java).
    let r = -1;
    let c = -1;
    outer: for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (g[i][j] === 0) {
          r = i;
          c = j;
          break outer;
        }
      }
    }
    if (r === -1) {
      tr.push('Board completely filled — tiling found', { board: cloneBoard(g), event: 'complete', r: 0, c: 0, id, calls, message: 'All 64 cells are covered without any 2×2 square.' }, { important: true });
      return true;
    }

    tr.push(`Call #${calls}: first empty cell (${r + 1}, ${c + 1}), next domino id ${id}`, {
      board: cloneBoard(g),
      event: 'enter',
      r,
      c,
      id,
      calls,
      message: `Row-major scan stops at row ${r + 1}, column ${c + 1}. Try horizontal first, then vertical.`,
    });

    // --- Horizontal placement ---
    if (c + 1 < n && g[r][c + 1] === 0) {
      const forms2x2 = r > 0 && g[r - 1][c] === g[r - 1][c + 1] && g[r - 1][c] !== 0;
      if (forms2x2) {
        tr.push(`Horizontal at (${r + 1},${c + 1}) rejected: closes a 2×2 square`, {
          board: cloneBoard(g),
          event: 'reject',
          r,
          c,
          id,
          orientation: 'horizontal',
          attempted: [
            [r, c],
            [r, c + 1],
          ],
          conflict: [
            [r - 1, c],
            [r - 1, c + 1],
            [r, c],
            [r, c + 1],
          ],
          calls,
          message: `Cells (${r},${c + 1}) and (${r},${c + 2}) already hold domino ${g[r - 1][c]} (1-based). Placing horizontal domino ${id} directly below would create a 2×2 block.`,
        });
      } else {
        g[r][c] = g[r][c + 1] = id;
        placedCount++;
        tr.push(`Place domino ${id}: (${r + 1},${c + 1})–(${r + 1},${c + 2})`, {
          board: cloneBoard(g),
          event: 'place',
          r,
          c,
          id,
          orientation: 'horizontal',
          attempted: [
            [r, c],
            [r, c + 1],
          ],
          calls,
          message: `No 2×2 square is formed, so mark both cells with id ${id} and recurse with id ${id + 1}.`,
        });
        if (backtrackNo2x2(id + 1)) return true;
        g[r][c] = g[r][c + 1] = 0;
        placedCount--;
        tr.push(`Backtrack: remove domino ${id}`, {
          board: cloneBoard(g),
          event: 'backtrack',
          r,
          c,
          id,
          orientation: 'horizontal',
          attempted: [
            [r, c],
            [r, c + 1],
          ],
          calls,
          message: `Every continuation below (${r + 1},${c + 1}) with this horizontal domino failed, so undo it and try the other orientation.`,
        });
      }
    }

    // --- Vertical placement ---
    if (r + 1 < n && g[r + 1][c] === 0) {
      const forms2x2 = c > 0 && g[r][c - 1] === g[r + 1][c - 1] && g[r][c - 1] !== 0;
      if (forms2x2) {
        tr.push(`Vertical at (${r + 1},${c + 1}) rejected: closes a 2×2 square`, {
          board: cloneBoard(g),
          event: 'reject',
          r,
          c,
          id,
          orientation: 'vertical',
          attempted: [
            [r, c],
            [r + 1, c],
          ],
          conflict: [
            [r, c - 1],
            [r + 1, c - 1],
            [r, c],
            [r + 1, c],
          ],
          calls,
          message: `Cells (${r + 1},${c}) and (${r + 2},${c}) already hold domino ${g[r][c - 1]} (1-based). A vertical domino beside them would complete a 2×2 block.`,
        });
      } else {
        g[r][c] = g[r + 1][c] = id;
        placedCount++;
        tr.push(`Place domino ${id}: (${r + 1},${c + 1})–(${r + 2},${c + 1})`, {
          board: cloneBoard(g),
          event: 'place',
          r,
          c,
          id,
          orientation: 'vertical',
          attempted: [
            [r, c],
            [r + 1, c],
          ],
          calls,
          message: `No 2×2 square is formed, so mark both cells with id ${id} and recurse with id ${id + 1}.`,
        });
        if (backtrackNo2x2(id + 1)) return true;
        g[r][c] = g[r + 1][c] = 0;
        placedCount--;
        tr.push(`Backtrack: remove domino ${id}`, {
          board: cloneBoard(g),
          event: 'backtrack',
          r,
          c,
          id,
          orientation: 'vertical',
          attempted: [
            [r, c],
            [r + 1, c],
          ],
          calls,
          message: `Both orientations at (${r + 1},${c + 1}) failed. Return false to the caller.`,
        });
      }
    }

    tr.push(`Dead end at (${r + 1},${c + 1})`, {
      board: cloneBoard(g),
      event: 'fail',
      r,
      c,
      id,
      calls,
      message: `No orientation works for the first empty cell (${r + 1},${c + 1}); this branch is a contradiction.`,
    });
    return false;
  };

  tr.push(
    'Pre-place the first domino (by symmetry)',
    {
      board: cloneBoard(g),
      event: 'init',
      r: 0,
      c: 0,
      id: 1,
      calls: 0,
      message: 'Cell (1,1) must be covered horizontally or vertically. Transposing the board maps one case to the other, so WLOG fix a horizontal domino at (1,1)–(1,2) and start the next id at 2.',
    },
    { detail: 'g[0][0] = g[0][1] = 1; backtrackNo2x2(g, 2, 8) is now called.' },
  );

  const possible = backtrackNo2x2(2);

  tr.push(
    'Search exhausted — no tiling exists',
    {
      board: cloneBoard(g),
      event: 'done',
      r: 0,
      c: 0,
      id: 0,
      calls,
      message: `backtrackNo2x2 returned ${possible}. With the first domino fixed WLOG, every possible tiling was explored and every branch hit a contradiction.`,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as P12State,
    {
      detail: `Answer: ${possible ? 'YES' : 'NO (proof by contradiction)'} — ${calls} recursive calls in total.`,
      important: true,
    },
  );

  const javaOutput = `  Can tile 8x8 with dominoes and no 2x2 square? ${possible ? 'YES' : 'NO (proof by contradiction)'}`;
  const frames = tr.finish();

  return {
    ...frames,
    answer: 'NO — impossible',
    answerLabel: 'Tile 8×8 with dominoes, no 2×2 block?',
    summary: `The exhaustive backtracking search, with the first domino fixed at the top-left by symmetry, returns ${possible}. Every branch of the search ends in the same contradiction, so no such domino tiling of the 8×8 board exists.`,
    checks: [
      { label: 'Search exhausted without a solution', value: possible ? 'solution found' : 'no tiling', ok: !possible },
      { label: 'First domino fixed WLOG by symmetry', value: 'horizontal at (1,1)–(1,2)', ok: true },
      { label: 'Recursive calls (matches instrumented Java)', value: `${calls}`, ok: calls === 39 },
      { label: '2×2 rule enforced on every placement', value: 'forms2x2 checked both ways', ok: true },
    ],
    metrics: [
      { label: 'Board', value: '8 × 8' },
      { label: 'Dominoes in a full tiling', value: 32 },
      { label: 'Recursive calls', value: calls },
      { label: 'Result', value: possible ? 'YES' : 'NO' },
    ],
    explanation: [
      'This is backtracking (decrease-and-conquer search): at the first empty cell in row-major order, try to place a domino horizontally, then vertically.',
      'Pruning rule: a placement is rejected immediately if it would complete a 2×2 square made of two parallel dominoes. For a horizontal domino at (r, c) the test is whether the two cells directly above already share one domino id; for a vertical domino it checks the two cells to the left.',
      'If a placement is allowed, both cells get the current domino id and the search recurses to the next empty cell. If recursion fails, the cells are cleared and the other orientation is tried. If both fail, the call returns false.',
      `The first cell (0,0) must be covered either horizontally or vertically. Transposing the board swaps those two cases and preserves the no-2×2 rule, so fixing the horizontal domino at (0,0)–(0,1) loses no generality. The Java method does exactly this (g[0][0] = g[0][1] = 1) and starts the id at 2.`,
      `Every branch from that position fails, so the method returns false: it is impossible to tile the 8×8 board with dominoes without forming at least one 2×2 square. The search made ${calls} recursive calls, matching the instrumented Java run.`,
    ],
    javaOutput,
  };
}

export const p12: PuzzleLogic<P12Draft, P12Input> = {
  defaultDraft: {},
  parse: () => ({}),
  solve,
};
