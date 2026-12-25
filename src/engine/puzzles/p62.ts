// Book puzzle 62 — Picking Up Coins
// A robot starts in the top-left cell of an n x m board and moves only right or
// down; cells hold at most one coin. C[i][j] = max(C[i-1][j], C[i][j-1]) + c[i][j]
// with zero border gives the maximum number of coins collectable on a path to
// the bottom-right cell. The trace fills C row by row and backtracks a path.
import { InputError, type PuzzleLogic } from '../types';
import type { GridCell, ViewSpec } from '../bookView';
import { bitRows } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P62Draft = { gridText: string };
export type P62Input = { grid: number[][] };

function parse(draft: P62Draft): P62Input {
  const grid = bitRows(draft.gridText, 'coin grid');
  if (grid.length < 2 || grid.length > 10) throw new InputError('The coin grid must have 2–10 rows.');
  if (grid[0].length < 2 || grid[0].length > 10) throw new InputError('The coin grid must have 2–10 columns.');
  return { grid };
}

function coinGrid(grid: number[][], path: [number, number][], highlight: [number, number][] | null = null, label = 'Coin board'): ViewSpec {
  const onPath = new Set(path.map(([r, c]) => `${r},${c}`));
  const cells: GridCell[][] = grid.map((row, r) =>
    row.map((v, c) => {
      const k = `${r},${c}`;
      return {
        text: onPath.has(k) ? '●' : v ? '●' : '',
        tone: onPath.has(k) ? 'acid' : v ? 'amber' : 'muted',
        ring: onPath.has(k),
        sub: `${r + 1},${c + 1}`,
      };
    }),
  );
  return {
    kind: 'grid',
    label,
    cells,
    highlight: highlight ?? path,
    cellSize: 'md',
  };
}

function solve(input: P62Input) {
  const g = input.grid;
  const R = g.length;
  const C = g[0].length;
  const tr = new BookTrace();
  const dp: number[][] = Array.from({ length: R }, () => Array(C).fill(0));
  const choice: string[][] = Array.from({ length: R }, () => Array(C).fill('start'));

  tr.push(
    'Coin board',
    {
      ...coinGrid(g, [], [], `Coin board (${R} × ${C})`),
      stats: [
        { label: 'Rows n', value: R },
        { label: 'Columns m', value: C },
        { label: 'Total coins', value: g.flat().reduce((a, b) => a + b, 0) },
        { label: 'C[i,j] filled', value: '0 / ' + R * C },
      ],
      note: 'A robot starts at the top-left cell (row 1, column 1) and may move only one cell right or one cell down per step. It must finish at the bottom-right cell. Each visited cell with a coin (amber dot) adds 1 to the collection.',
    },
    `C[i][j] = max(C[i−1][j], C[i][j−1]) + c[i][j], with C = 0 outside the top and left borders. The table is filled row by row; each value is the best coin count reaching that cell.`,
    true,
  );

  const tableSpec = (cur: [number, number] | null, note: string): ViewSpec => ({
    kind: 'table',
    label: 'DP table C[i][j]',
    colHeaders: Array.from({ length: C }, (_, j) => `c${j + 1}`),
    rowHeaders: Array.from({ length: R }, (_, i) => `r${i + 1}`),
    rows: dp.map((row, i) => row.map((v, j) => (i < (cur?.[0] ?? -1) || (i === (cur?.[0] ?? -1) && j <= (cur?.[1] ?? -1)) ? v : '·'))),
    highlight: cur ? [cur] : [],
    stats: [
      { label: 'Filled cells', value: cur ? `${cur[0] * C + cur[1] + 1} / ${R * C}` : `0 / ${R * C}` },
      { label: 'Best at current cell', value: cur ? dp[cur[0]][cur[1]] : 0 },
      { label: 'Coin in current cell', value: cur ? g[cur[0]][cur[1]] : 0 },
    ],
    note,
  });

  for (let i = 0; i < R; i++) {
    for (let j = 0; j < C; j++) {
      const up = i > 0 ? dp[i - 1][j] : 0;
      const left = j > 0 ? dp[i][j - 1] : 0;
      const best = Math.max(up, left);
      dp[i][j] = best + g[i][j];
      if (i === 0 && j === 0) choice[i][j] = 'start';
      else if (up >= left) choice[i][j] = 'up';
      else choice[i][j] = 'left';
      tr.push(
        `Cell (${i + 1},${j + 1}): max(${i > 0 ? up : '—'}, ${j > 0 ? left : '—'}) + ${g[i][j]} = ${dp[i][j]}`,
        tableSpec([i, j], `C[${i + 1}][${j + 1}] = max(C[${i}][${j + 1}], C[${i + 1}][${j}]) + c = max(${i > 0 ? up : 0}, ${j > 0 ? left : 0}) + ${g[i][j]} = ${dp[i][j]}. Coming from ${choice[i][j] === 'start' ? 'the start cell' : choice[i][j] === 'up' ? 'above (down move)' : 'the left (right move)'}.`),
        i === 0 && j === 0
          ? `Top-left cell: C[1][1] = c[1][1] = ${dp[0][0]}.`
          : `C[${i + 1}][${j + 1}] = max(C above = ${up}, C left = ${left}) + coin ${g[i][j]} = ${best} + ${g[i][j]} = ${dp[i][j]}.`,
        i === R - 1 && j === C - 1,
      );
    }
  }

  // Backtrack from the bottom-right cell.
  const path: [number, number][] = [];
  let i = R - 1;
  let j = C - 1;
  while (true) {
    path.push([i, j]);
    if (i === 0 && j === 0) break;
    const up = i > 0 ? dp[i - 1][j] : -1;
    const left = j > 0 ? dp[i][j - 1] : -1;
    if (up >= left) i--;
    else j--;
  }
  path.reverse();
  const moves: string[] = [];
  for (let k = 1; k < path.length; k++) {
    const [pr, pc] = path[k - 1];
    const [nr, nc] = path[k];
    moves.push(nr > pr ? 'D' : 'R');
  }
  const best = dp[R - 1][C - 1];
  const pathCoins = path.reduce((a, [r, c]) => a + g[r][c], 0);
  const moveText = moves.join(' ');
  const routeText = path.map(([r, c]) => `(${r + 1},${c + 1})`).join(' → ');

  // Independent re-verification of the recurrence and of the path's validity.
  const verify: number[][] = Array.from({ length: R }, () => Array(C).fill(0));
  let recurrenceOk = true;
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      verify[r][c] = Math.max(r > 0 ? verify[r - 1][c] : 0, c > 0 ? verify[r][c - 1] : 0) + g[r][c];
      if (verify[r][c] !== dp[r][c]) recurrenceOk = false;
    }
  }
  const pathOk =
    path[0][0] === 0 &&
    path[0][1] === 0 &&
    path[path.length - 1][0] === R - 1 &&
    path[path.length - 1][1] === C - 1 &&
    path.every(([r, c], k) => k === 0 || (r - path[k - 1][0] === 0 ? c - path[k - 1][1] === 1 : r - path[k - 1][0] === 1 && c - path[k - 1][1] === 0));

  tr.push(
    `Maximum ${best} coin${best === 1 ? '' : 's'} · route ${moveText}`,
    {
      ...coinGrid(g, path, null, `Optimal route collects ${best} coin${best === 1 ? '' : 's'}`),
      stats: [
        { label: 'Maximum coins', value: best },
        { label: 'Coins on chosen path', value: pathCoins },
        { label: 'Moves R/D', value: moves.length },
        { label: 'Path cells', value: path.length },
      ],
      note: `Route: ${routeText}. Moves: ${moveText}. One of possibly several optimal routes (ties were resolved toward “from above”).`,
    },
    `Backtracking from C[${R}][${C}] = ${best} picks the predecessor (above or left) with the larger C value until (1,1). The resulting path collects ${pathCoins} coins in ${moves.length} right/down moves.`,
    true,
  );

  return bookResult(tr, {
    answer: `Maximum ${best} coin${best === 1 ? '' : 's'} · route ${moveText}`,
    answerLabel: 'Most coins collectable',
    summary: `The robot can collect at most ${best} coin${best === 1 ? '' : 's'}. Fill C[i][j] = max(C[i−1][j], C[i][j−1]) + c[i][j]; the bottom-right entry is ${best}. Backtracking through the larger predecessor gives the route ${routeText} (${moves.length} moves: ${moveText}).`,
    checks: [
      check('DP bottom-right entry = maximum', `${dp[R - 1][C - 1]}`, dp[R - 1][C - 1] === best),
      check('Recurrence holds for every cell', `${R * C} cells`, recurrenceOk),
      check('Route runs from top-left to bottom-right by right/down steps', `${path.length} cells, ${moves.length} moves`, pathOk && moves.length === R + C - 2 && path.length === R + C - 1),
      check('Coins on route equal the DP optimum', `${pathCoins} = ${best}`, pathCoins === best),
      check('Chosen path is optimal', `no route can exceed ${best}`, pathCoins === dp[R - 1][C - 1]),
    ],
    metrics: [
      { label: 'Board', value: `${R} × ${C}` },
      { label: 'Total coins on board', value: g.flat().reduce((a, b) => a + b, 0) },
      { label: 'Maximum collectable', value: best },
      { label: 'Route length', value: `${moves.length} moves` },
      { label: 'Route', value: moveText },
    ],
    explanation: [
      'Any path reaching cell (i, j) must arrive either from (i − 1, j) directly above or from (i, j − 1) directly to the left. Once there, it picks up c[i][j] coins if a coin is present.',
      'Define C[i][j] as the largest number of coins collectable by a monotone path from (1, 1) to (i, j). Then C[i][j] = max(C[i − 1][j], C[i][j − 1]) + c[i][j], with C[0][j] = C[i][0] = 0 for the missing neighbours.',
      'Because every cell depends only on cells above it and to its left, the table can be filled row by row (or column by column). The bottom-right entry C[n][m] is the answer.',
      'Optimal substructure: if a best path to (i, j) came from above, its prefix must be a best path to (i − 1, j); otherwise replacing the prefix with a better one would improve the whole path. So taking the maximum over the two predecessors is safe.',
      'Recovering a path: start at (n, m) and walk to whichever predecessor achieved the maximum (above on ties here). Reverse the recorded cells; this gives a route with exactly C[n][m] coins.',
      `This board: filling all ${R * C} cells gives C[${R}][${C}] = ${best}. The backtracked route visits ${path.length} cells (${routeText}) and collects exactly ${pathCoins} coins.`,
      'Complexity: O(nm) time and O(nm) space for the table (O(n) space suffices if only the count is required, but the full table is needed to rebuild the route).',
    ],
    javaOutput: [
      `  board ${R} x ${C}: ${g.map((r) => r.join('')).join(' / ')}`,
      ...dp.map((row) => `  C: ${row.map((v) => String(v).padStart(2, ' ')).join(' ')}`),
      `  maximum coins = ${dp[R - 1][C - 1]}`,
      `  path = ${routeText}`,
      `  moves = ${moveText}`,
    ].join('\n'),
  });
}

export const p62: PuzzleLogic<P62Draft, P62Input> = {
  defaultDraft: { gridText: '100101;010100;101010;001001;100010' },
  presets: [
    { label: 'Default 5 × 6 board (max 5)', draft: { gridText: '100101;010100;101010;001001;100010' } },
    { label: 'Alternating 5 × 6 board (max 5)', draft: { gridText: '101001;010100;001010;010101;100010' } },
    { label: 'No coins at all (max 0)', draft: { gridText: '00000;00000;00000' } },
    { label: 'All cells have coins (3 × 4 → 6)', draft: { gridText: '1111;1111;1111' } },
  ],
  parse,
  solve,
};
