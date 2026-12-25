// Puzzle 13 — Blocked Paths
// Java: Assignment3Puzzles.solveBlockedGridPaths()
// Original: 4x5 grid, blocked cell (2,2) (0-based), dp[0][0] = 1,
//   dp[i][j] = (i>0 ? dp[i-1][j] : 0) + (j>0 ? dp[i][j-1] : 0) for every unblocked cell
//   except (0,0); blocked cells keep 0. Answer dp[rows-1][cols-1] = 17.
// Translation notes:
//  - The same recurrence and row-major fill order are used. Grid size and the set of
//    blocked cells are configurable. Cells with a blocked flag are skipped (left at 0).
import { InputError, TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P13Draft = { rows: number; cols: number; blocked: number[][] };
export type P13Input = { rows: number; cols: number; blocked: boolean[][] };

type P13State = {
  phase: 'init' | 'start' | 'cell' | 'blocked' | 'done';
  rows: number;
  cols: number;
  blocked: boolean[][];
  dp: number[][];
  i: number;
  j: number;
  up?: number;
  left?: number;
  value?: number;
  computedCells?: number;
};

const cloneBool = (b: boolean[][]) => b.map((row) => [...row]);
const cloneDp = (d: number[][]) => d.map((row) => [...row]);

function parse(draft: P13Draft): P13Input {
  const { rows, cols, blocked } = draft;
  if (!Number.isInteger(rows) || !Number.isInteger(cols)) throw new InputError('Rows and columns must be whole numbers.');
  if (rows < 2 || rows > 10 || cols < 2 || cols > 10) throw new InputError('Use a grid from 2 × 2 up to 10 × 10.');
  if (!Array.isArray(blocked)) throw new InputError('Blocked cells must be a list of [row, col] pairs.');
  const grid = Array.from({ length: rows }, () => new Array<boolean>(cols).fill(false));
  for (const cell of blocked) {
    if (!Array.isArray(cell) || cell.length !== 2 || !Number.isInteger(cell[0]) || !Number.isInteger(cell[1])) {
      throw new InputError('Each blocked cell must be an integer [row, column] pair (0-based).');
    }
    const [r, c] = cell;
    if (r < 0 || r >= rows || c < 0 || c >= cols) throw new InputError(`Blocked cell (${r}, ${c}) lies outside the ${rows} × ${cols} grid.`);
    if (r === 0 && c === 0) throw new InputError('The start cell (1, 1) cannot be blocked.');
    if (r === rows - 1 && c === cols - 1) throw new InputError('The destination cell cannot be blocked.');
    grid[r][c] = true;
  }
  return { rows, cols, blocked: grid };
}

function solve(input: P13Input): SolveOutput {
  const { rows, cols } = input;
  const blocked = cloneBool(input.blocked);
  const tr = new TraceCollector();
  const dp: number[][] = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  let computed = 0;

  tr.push(
    'Create the DP table',
    { phase: 'init', rows, cols, blocked: cloneBool(blocked), dp: cloneDp(dp), i: -1, j: -1, computedCells: 0 },
    {
      detail: `${rows} × ${cols} table filled with 0. Blocked cell${blocked.flat().filter(Boolean).length === 1 ? '' : 's'}: ${
        blocked
          .flatMap((row, r) => row.map((b, c) => (b ? `(${r + 1},${c + 1})` : null)))
          .filter(Boolean)
          .join(', ') || 'none'
      }.`,
    },
  );

  dp[0][0] = 1;
  computed = 1;
  tr.push(
    'Base case: dp[1][1] = 1',
    { phase: 'start', rows, cols, blocked: cloneBool(blocked), dp: cloneDp(dp), i: 0, j: 0, value: 1, computedCells: computed },
    { detail: 'There is exactly one way to be at the start cell: take no steps. Every other cell is reached from above or from the left.' },
  );

  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      if (blocked[i][j]) {
        tr.push(
          `Cell (${i + 1},${j + 1}) is blocked — skip`,
          { phase: 'blocked', rows, cols, blocked: cloneBool(blocked), dp: cloneDp(dp), i, j, value: 0, computedCells: computed },
          { detail: 'The cell stays 0: no path may enter it, so it contributes nothing to the cells below or to the right.' },
        );
        continue;
      }
      if (i === 0 && j === 0) continue;
      const up = i > 0 ? dp[i - 1][j] : 0;
      const left = j > 0 ? dp[i][j - 1] : 0;
      dp[i][j] = up + left;
      computed++;
      tr.push(
        `dp[${i + 1}][${j + 1}] = ${i > 0 ? `dp[${i}][${j + 1}]` : '0'} + ${j > 0 ? `dp[${i + 1}][${j}]` : '0'} = ${up} + ${left} = ${dp[i][j]}`,
        { phase: 'cell', rows, cols, blocked: cloneBool(blocked), dp: cloneDp(dp), i, j, up, left, value: dp[i][j], computedCells: computed },
        {
          detail: `Ways to reach (${i + 1},${j + 1}) = ways from above (${up}) + ways from the left (${left}) = ${dp[i][j]}.`,
          important: i === rows - 1 && j === cols - 1,
        },
      );
    }
  }

  const answer = dp[rows - 1][cols - 1];
  tr.push(
    `Destination value: ${answer} paths`,
    { phase: 'done', rows, cols, blocked: cloneBool(blocked), dp: cloneDp(dp), i: rows - 1, j: cols - 1, value: answer, computedCells: computed },
    { detail: `dp[${rows}][${cols}] = ${answer}: the number of monotone paths from the top-left to the bottom-right corner that avoid blocked cells.`, important: true },
  );

  const javaOutput = [
    '  DP Table (X = blocked):',
    ...dp.map((row, r) => '    ' + row.map((val, c) => String(blocked[r][c] ? 'X' : val).padStart(4)).join('')),
    `  Total shortest paths from A to B: ${answer}`,
  ].join('\n');

  const frames = tr.finish();
  const blockedCount = blocked.flat().filter(Boolean).length;
  return {
    ...frames,
    answer: `${answer} paths`,
    answerLabel: 'Monotone paths from A to B',
    summary: `Filling the table row by row with dp[i][j] = dp[i-1][j] + dp[i][j-1] (and 0 on blocked cells) gives dp[${rows}][${cols}] = ${answer}.`,
    checks: [
      { label: 'Base case', value: `dp[1][1] = ${dp[0][0]}`, ok: dp[0][0] === 1 },
      { label: 'Blocked cells stay zero', value: `${blockedCount} blocked`, ok: blocked.every((row, r) => row.every((b, c) => !b || dp[r][c] === 0)) },
      {
        label: 'Destination = up + left',
        value:
          rows > 1 && cols > 1
            ? `${dp[rows - 2][cols - 1]} + ${dp[rows - 1][cols - 2]} = ${dp[rows - 2][cols - 1] + dp[rows - 1][cols - 2]}`
            : `${answer}`,
        ok: rows === 1 || cols === 1 || dp[rows - 2][cols - 1] + dp[rows - 1][cols - 2] === answer,
      },
    ],
    metrics: [
      { label: 'Grid', value: `${rows} × ${cols}` },
      { label: 'Blocked cells', value: blockedCount },
      { label: 'Cells computed', value: computed },
      { label: 'Paths (A → B)', value: answer },
    ],
    explanation: [
      'Let dp[i][j] be the number of paths from the top-left corner (0,0) to cell (i,j) that only move right or down and never enter a blocked cell.',
      'Base case: dp[0][0] = 1 — there is one empty path at the start.',
      'Recurrence: every path into (i,j) arrives either from above (i−1,j) or from the left (i,j−1). These sets are disjoint, so dp[i][j] = dp[i-1][j] + dp[i][j-1]; out-of-bounds terms are 0. A blocked cell is skipped and keeps value 0.',
      'The loops visit cells row by row, so both the upper neighbour and the left neighbour are already final when a cell is computed. No paths are double-counted because the last move is either down or right, never both.',
      `dp[rows-1][cols-1] = ${answer}. The original Java message calls these "shortest paths"; since every monotone path has the same length (rows + cols − 2 steps), counting them by this DP is exact.`,
    ],
    javaOutput,
  };
}

export const p13: PuzzleLogic<P13Draft, P13Input> = {
  defaultDraft: { rows: 4, cols: 5, blocked: [[2, 2]] },
  presets: [
    { label: 'Java grid, blocked (3,3)', draft: { rows: 4, cols: 5, blocked: [[2, 2]] } },
    { label: 'No blocked cells (3 × 4)', draft: { rows: 3, cols: 4, blocked: [] } },
    { label: 'Two blocked cells (5 × 5)', draft: { rows: 5, cols: 5, blocked: [[1, 2], [3, 1]] } },
  ],
  parse,
  solve,
};
