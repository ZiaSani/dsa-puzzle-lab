// Puzzle 20 — Maximum Sum Descent
// Java: Assignment3Puzzles.solveMaximumTrianglePath()
// Original triangle: {{2}, {4,5}, {7,4,3}, {6,9,6,1}}.
//   maximumSums[0][0] = valueTriangle[0][0];
//   for r = 1..n-1, c = 0..r:
//     c == 0        -> from dp[r-1][0],          parent = 0
//     c == r        -> from dp[r-1][r-1],        parent = c - 1
//     dp[r-1][c-1] >= dp[r-1][c] -> from c - 1,  parent = c - 1
//     else                        -> from c,      parent = c
//   bestCol = argmax dp[n-1][c]; backtrack via parentColumns.
// Translation notes: triangle contents and number of rows are configurable (2..6 rows).
// The DP, tie-breaking (>= prefers the left parent) and path recovery are unchanged.
import { InputError, TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P20Draft = { triangle: number[][] };
export type P20Input = { triangle: number[][] };

export const P20_DEFAULT_TRIANGLE = [
  [2],
  [4, 5],
  [7, 4, 3],
  [6, 9, 6, 1],
];

const PRESET_3 = [[3], [7, 4], [2, 4, 6]];
const PRESET_5 = [[5], [9, 2], [3, 8, 4], [1, 6, 2, 9], [7, 3, 5, 8, 2]];

export type P20State = {
  phase: 'init' | 'cell' | 'best' | 'path' | 'done';
  triangle: number[][];
  n: number;
  dp: number[][];
  parents: number[][];
  r?: number;
  c?: number;
  fromCol?: number | null;
  value?: number;
  candidates?: string;
  bestCol?: number;
  pathCells?: { r: number; c: number }[];
  pathIndex?: number;
  pathValues?: number[];
};

const clone2 = (m: number[][]) => m.map((row) => [...row]);

function parse(draft: P20Draft): P20Input {
  const triangle = draft.triangle;
  if (!Array.isArray(triangle) || triangle.length < 2 || triangle.length > 6) {
    throw new InputError('Use a triangle with 2 to 6 rows.');
  }
  const n = triangle.length;
  const clean: number[][] = [];
  for (let r = 0; r < n; r++) {
    const row = triangle[r];
    if (!Array.isArray(row) || row.length !== r + 1) {
      throw new InputError(`Row ${r + 1} must contain exactly ${r + 1} number${r + 1 === 1 ? '' : 's'} (a triangle of ${n} rows).`);
    }
    const cleanRow: number[] = [];
    for (let c = 0; c <= r; c++) {
      const v = row[c];
      if (typeof v !== 'number' || Number.isNaN(v)) throw new InputError(`Row ${r + 1}, position ${c + 1} is empty.`);
      if (!Number.isInteger(v)) throw new InputError(`Row ${r + 1}, position ${c + 1} must be a whole number.`);
      if (v < -9999 || v > 9999) throw new InputError('Values must be between −9999 and 9999.');
      cleanRow.push(v);
    }
    clean.push(cleanRow);
  }
  return { triangle: clean };
}

function solve(input: P20Input): SolveOutput {
  const valueTriangle = clone2(input.triangle);
  const n = valueTriangle.length;
  const tr = new TraceCollector();
  const maximumSums: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  const parentColumns: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  const dpSnap = () => clone2(maximumSums);
  const parSnap = () => clone2(parentColumns);
  const triangleSnap = () => clone2(valueTriangle);

  tr.push(
    'Create the DP and parent tables',
    { phase: 'init', triangle: triangleSnap(), n, dp: dpSnap(), parents: parSnap() },
    { detail: `${n} rows. maximumSums[r][c] will hold the best sum of a descent ending at cell (r,c); parentColumns records which parent came from the row above.` },
  );

  maximumSums[0][0] = valueTriangle[0][0];
  parentColumns[0][0] = 0;
  tr.push(
    `Base case: dp[1][1] = ${maximumSums[0][0]}`,
    { phase: 'cell', triangle: triangleSnap(), n, dp: dpSnap(), parents: parSnap(), r: 0, c: 0, value: maximumSums[0][0], fromCol: null, candidates: `triangle[0][0] = ${valueTriangle[0][0]}` },
    { detail: 'The only descent of length 1 is the apex itself.' },
  );

  for (let r = 1; r < n; r++) {
    for (let c = 0; c <= r; c++) {
      if (c === 0) {
        maximumSums[r][c] = maximumSums[r - 1][0] + valueTriangle[r][c];
        parentColumns[r][c] = 0;
        tr.push(
          `dp[${r + 1}][1] = dp[${r}][1] + ${valueTriangle[r][c]} = ${maximumSums[r][c]} (left edge)`,
          { phase: 'cell', triangle: triangleSnap(), n, dp: dpSnap(), parents: parSnap(), r, c, value: maximumSums[r][c], fromCol: 0, candidates: `only parent (${r}, 1) from the left edge` },
          { detail: `Column 0 has a single parent directly above: dp[${r}][1] = ${maximumSums[r - 1][0]} + ${valueTriangle[r][c]} = ${maximumSums[r][c]}.` },
        );
      } else if (c === r) {
        maximumSums[r][c] = maximumSums[r - 1][c - 1] + valueTriangle[r][c];
        parentColumns[r][c] = c - 1;
        tr.push(
          `dp[${r + 1}][${c + 1}] = dp[${r}][${c}] + ${valueTriangle[r][c]} = ${maximumSums[r][c]} (right edge)`,
          { phase: 'cell', triangle: triangleSnap(), n, dp: dpSnap(), parents: parSnap(), r, c, value: maximumSums[r][c], fromCol: c - 1, candidates: `only parent (${r}, ${c}) from the right edge` },
          { detail: `The rightmost cell has a single parent above-left: dp[${r}][${c}] = ${maximumSums[r - 1][c - 1]} + ${valueTriangle[r][c]} = ${maximumSums[r][c]}.` },
        );
      } else if (maximumSums[r - 1][c - 1] >= maximumSums[r - 1][c]) {
        maximumSums[r][c] = maximumSums[r - 1][c - 1] + valueTriangle[r][c];
        parentColumns[r][c] = c - 1;
        tr.push(
          `dp[${r + 1}][${c + 1}] = max(${maximumSums[r - 1][c - 1]}, ${maximumSums[r - 1][c]}) + ${valueTriangle[r][c]} = ${maximumSums[r][c]} (tie → left parent)`,
          {
            phase: 'cell',
            triangle: triangleSnap(),
            n,
            dp: dpSnap(),
            parents: parSnap(),
            r,
            c,
            value: maximumSums[r][c],
            fromCol: c - 1,
            candidates: `above-left (${r}, ${c}) = ${maximumSums[r - 1][c - 1]}  vs  above (${r}, ${c + 1}) = ${maximumSums[r - 1][c]}`,
          },
          {
            detail: `${maximumSums[r - 1][c - 1]} ≥ ${maximumSums[r - 1][c]}, so the parent is column ${c} (above-left): ${maximumSums[r - 1][c - 1]} + ${valueTriangle[r][c]} = ${maximumSums[r][c]}.`,
          },
        );
      } else {
        maximumSums[r][c] = maximumSums[r - 1][c] + valueTriangle[r][c];
        parentColumns[r][c] = c;
        tr.push(
          `dp[${r + 1}][${c + 1}] = max(${maximumSums[r - 1][c - 1]}, ${maximumSums[r - 1][c]}) + ${valueTriangle[r][c]} = ${maximumSums[r][c]} (above parent)`,
          {
            phase: 'cell',
            triangle: triangleSnap(),
            n,
            dp: dpSnap(),
            parents: parSnap(),
            r,
            c,
            value: maximumSums[r][c],
            fromCol: c,
            candidates: `above-left (${r}, ${c}) = ${maximumSums[r - 1][c - 1]}  vs  above (${r}, ${c + 1}) = ${maximumSums[r - 1][c]}`,
          },
          {
            detail: `${maximumSums[r - 1][c]} > ${maximumSums[r - 1][c - 1]}, so the parent is column ${c + 1} (directly above): ${maximumSums[r - 1][c]} + ${valueTriangle[r][c]} = ${maximumSums[r][c]}.`,
          },
        );
      }
    }
  }

  // bestCol: first maximum (strict >) exactly like Java
  let bestCol = 0;
  for (let c = 1; c < n; c++) {
    if (maximumSums[n - 1][c] > maximumSums[n - 1][bestCol]) bestCol = c;
  }
  tr.push(
    `Best bottom cell: column ${bestCol + 1} with sum ${maximumSums[n - 1][bestCol]}`,
    { phase: 'best', triangle: triangleSnap(), n, dp: dpSnap(), parents: parSnap(), bestCol },
    { detail: `Bottom row DP values: ${maximumSums[n - 1].slice(0, n).join(', ')}. The largest is ${maximumSums[n - 1][bestCol]} at column ${bestCol + 1}.` },
  );

  // Reconstruct path: Java walks upward from (n-1, bestCol), adding valueTriangle[r][c], then reverses.
  const solutionPath: number[] = [];
  const pathCellsUp: { r: number; c: number }[] = [];
  for (let r = n - 1, c = bestCol; r >= 0; r--) {
    solutionPath.push(valueTriangle[r][c]);
    pathCellsUp.push({ r, c });
    c = parentColumns[r][c];
  }
  solutionPath.reverse();
  const pathCells = [...pathCellsUp].reverse();

  for (let i = 0; i < pathCells.length; i++) {
    const cell = pathCells[i];
    const isLast = i === pathCells.length - 1;
    tr.push(
      `Path step ${i + 1}: (${cell.r + 1},${cell.c + 1}) = ${valueTriangle[cell.r][cell.c]}`,
      {
        phase: isLast ? 'done' : 'path',
        triangle: triangleSnap(),
        n,
        dp: dpSnap(),
        parents: parSnap(),
        bestCol,
        pathCells: pathCells.map((p) => ({ ...p })),
        pathIndex: i,
        pathValues: [...solutionPath],
      },
      {
        detail: `Follow parentColumns upward: cell (${cell.r + 1},${cell.c + 1}) has value ${valueTriangle[cell.r][cell.c]}. Path so far (top-down once reversed): [${solutionPath.join(', ')}].`,
        important: isLast,
      },
    );
  }

  const javaOutput = [
    '  DP Triangle:',
    ...Array.from({ length: n }, (_, r) => '    ' + maximumSums[r].slice(0, r + 1).map((v) => String(v).padStart(3)).join('')),
    `  Maximum sum: ${maximumSums[n - 1][bestCol]} | Path: [${solutionPath.join(', ')}]`,
  ].join('\n');

  const best = maximumSums[n - 1][bestCol];
  const frames = tr.finish();
  const totalCells = (n * (n + 1)) / 2;
  const pathSum = solutionPath.reduce((a, b) => a + b, 0);
  const descentValid = pathCells.every((p, i) => i === 0 || (p.r === pathCells[i - 1].r + 1 && (p.c === pathCells[i - 1].c || p.c === pathCells[i - 1].c + 1)));
  return {
    ...frames,
    answer: `${best} — path ${solutionPath.join(' → ')}`,
    answerLabel: 'Maximum descent sum',
    summary: `Dynamic programming fills the triangle top-down (dp[r][c] = value + max(dp[r−1][c−1], dp[r−1][c])) and parent pointers recover the optimal descent ${solutionPath.join(' → ')} with sum ${best}.`,
    checks: [
      { label: 'Path sum = maximum', value: `${pathSum} = ${best}`, ok: pathSum === best },
      { label: 'Path is a valid descent', value: `${pathCells.length} cells, each down-left/down-right`, ok: descentValid },
      { label: 'Final DP value = max bottom row', value: `${best}`, ok: best === maximumSums[n - 1][bestCol] },
    ],
    metrics: [
      { label: 'Rows', value: n },
      { label: 'Cells computed', value: totalCells },
      { label: 'Maximum sum', value: best },
      { label: 'Path values', value: solutionPath.join(', ') },
    ],
    explanation: [
      'A descent starts at the apex and at every step moves to one of the two cells directly below. We want the maximum possible sum along such a path.',
      'Define dp[r][c] as the maximum sum of a descent ending at cell (r, c). Then dp[0][0] = triangle[0][0] and for r > 0: dp[r][c] = triangle[r][c] + max(dp[r−1][c−1], dp[r−1][c]) when both parents exist; on the left and right edges there is only one parent.',
      'The original Java code fills the table row by row and stores parentColumns[r][c] — the column of the parent that achieved the maximum. When the two candidate sums tie, the code uses >= and therefore prefers the above-left parent (column c − 1).',
      'After the last row is filled, the bottom cell with the largest dp value is chosen (first maximum), and the path is recovered by walking parentColumns upward until row 0, then reversing.',
      `For the triangle shown, the best sum is ${best} along the descent ${solutionPath.join(' → ')}.`,
    ],
    javaOutput,
  };
}

export const p20: PuzzleLogic<P20Draft, P20Input> = {
  defaultDraft: { triangle: clone2(P20_DEFAULT_TRIANGLE) },
  presets: [
    { label: 'Java triangle (4 rows)', draft: { triangle: clone2(P20_DEFAULT_TRIANGLE) } },
    { label: 'Negative values (3 rows)', draft: { triangle: clone2(PRESET_3) } },
    { label: 'Five rows', draft: { triangle: clone2(PRESET_5) } },
  ],
  parse,
  solve,
};
