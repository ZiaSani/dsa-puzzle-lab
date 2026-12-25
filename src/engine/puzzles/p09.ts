// Puzzle 9 — Mental Arithmetic
// Java: Assignment3Puzzles.solveMentalArithmetic()
// Original:
//   int n = 10;
//   int gaussSum = ((n * n - n) / 2) * 20 + n * 10;
//   int firstRow = n * (n + 1) / 2;
//   int rowMethodSum = n * firstRow + n * (n * (n - 1) / 2);
//   int directSum = 0;
//   for r in 0..n-1: for c in 0..n-1: directSum += r + c + 1;
// Translation notes:
//  - The table entry is (r + c + 1), confirmed by the direct-sum loop.
//  - The constants 20 and 10 in gaussSum are 2n and n for n = 10: off-diagonal
//    symmetric pairs contribute 2(r + c + 1) each and the diagonal contributes n².
//    To support other table sizes, the formula is generalised to
//    ((n*n - n) / 2) * (2*n) + n*n. For n = 10 this is exactly 45*20 + 100 = 1000,
//    identical to the original arithmetic. rowMethodSum and directSum are untouched.
import { InputError, TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P9Draft = { n: number };
export type P9Input = { n: number };

type P9Phase = 'init' | 'gauss-pair' | 'gauss-diag' | 'gauss-total' | 'row' | 'row-total' | 'direct' | 'done';

export type P9State = {
  n: number;
  phase: P9Phase;
  // Gauss pairing
  pairR?: number;
  pairC?: number;
  pairSum?: number;
  gaussOffDiagonal?: number;
  gaussDiag?: number;
  gaussTotal?: number;
  gaussFormula?: number;
  // Row method
  rowIndex?: number;
  rowSum?: number;
  rowTotal?: number;
  firstRow?: number;
  // Direct sum
  directR?: number;
  directC?: number;
  directValue?: number;
  directTotal?: number;
  directSum?: number;
};

function parse(draft: P9Draft): P9Input {
  const n = draft.n;
  if (typeof n !== 'number' || Number.isNaN(n)) throw new InputError('Enter the table size n.');
  if (!Number.isInteger(n)) throw new InputError('n must be a whole number.');
  if (n < 1) throw new InputError('The table needs at least one row (n ≥ 1).');
  if (n > 12) throw new InputError('This interactive supports table sizes up to 12 × 12.');
  return { n };
}

function solve(input: P9Input): SolveOutput {
  const n = input.n;
  const tr = new TraceCollector();

  tr.push(
    'Build the n × n table',
    { n, phase: 'init' },
    {
      detail: `Cell (r, c) holds r + c + 1 (0-based rows/columns), so row 1 is 1..${n} and each following row adds 1. For n = ${n} the table has ${n * n} cells.`,
    },
  );

  // --- Gauss pairing: off-diagonal symmetric pairs (r,c) and (c,r) ---
  let gaussOff = 0;
  for (let r = 0; r < n; r++) {
    for (let c = r + 1; c < n; c++) {
      const pairSum = (r + c + 1) + (c + r + 1);
      gaussOff += pairSum;
      tr.push(
        `Gauss pair (${r + 1},${c + 1}) + (${c + 1},${r + 1}) = ${pairSum}`,
        { n, phase: 'gauss-pair', pairR: r, pairC: c, pairSum, gaussOffDiagonal: gaussOff },
        {
          detail: `Cells ${r + c + 1} and ${c + r + 1} are mirror images across the main diagonal. Pair sum = ${pairSum}; running off-diagonal total = ${gaussOff}.`,
        },
      );
    }
  }
  let gaussDiag = 0;
  for (let r = 0; r < n; r++) gaussDiag += 2 * r + 1;
  tr.push(
    `Diagonal cells: ${Array.from({ length: n }, (_, r) => 2 * r + 1).join(' + ')} = ${gaussDiag}`,
    { n, phase: 'gauss-diag', gaussOffDiagonal: gaussOff, gaussDiag },
    { detail: `The n diagonal cells are unique (not paired): 1, 3, 5, … summing to n² = ${gaussDiag}.` },
  );
  const gaussSum = gaussOff + gaussDiag;
  const gaussFormula = ((n * n - n) / 2) * (2 * n) + n * n;
  tr.push(
    `Gauss total: ${gaussOff} + ${gaussDiag} = ${gaussSum}`,
    { n, phase: 'gauss-total', gaussOffDiagonal: gaussOff, gaussDiag, gaussTotal: gaussSum, gaussFormula },
    {
      detail: `Closed form: ((n² − n)/2) × 2n + n² = ${(n * n - n) / 2} × ${2 * n} + ${n * n} = ${gaussFormula}${gaussFormula === gaussSum ? ' ✓' : ' ✗'}.${n === 10 ? ' For n = 10 this is the Java expression ((n*n - n)/2)*20 + n*10.' : ''}`,
      important: true,
    },
  );

  // --- Row method (exact Java expressions) ---
  const firstRow = (n * (n + 1)) / 2;
  let rowTotal = 0;
  for (let r = 0; r < n; r++) {
    const rowSum = firstRow + n * r;
    rowTotal += rowSum;
    tr.push(
      `Row ${r + 1}: firstRow + n × ${r} = ${rowSum}`,
      { n, phase: 'row', rowIndex: r, rowSum, rowTotal, firstRow },
      {
        detail: `Row ${r + 1} contains ${Array.from({ length: n }, (_, c) => r + c + 1).join(', ')} — its sum is firstRow (${firstRow}) + ${n} × ${r} = ${rowSum}. Running total: ${rowTotal}.`,
      },
    );
  }
  const rowMethodSum = n * firstRow + n * ((n * (n - 1)) / 2);
  tr.push(
    `Row method total: n × firstRow + n × (n(n − 1)/2) = ${rowMethodSum}`,
    { n, phase: 'row-total', rowTotal, rowMethodSum, firstRow, gaussOffDiagonal: gaussOff, gaussDiag, gaussTotal: gaussSum, gaussFormula },
    {
      detail: `${n} × ${firstRow} + ${n} × ${(n * (n - 1)) / 2} = ${rowMethodSum}. Matches the row-by-row running total ${rowTotal}.`,
      important: true,
    },
  );

  // --- Direct summation (double loop, exact Java order) ---
  let directSum = 0;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const value = r + c + 1;
      directSum += value;
      tr.push(
        `Add cell (${r + 1},${c + 1}) = ${value} → ${directSum}`,
        { n, phase: 'direct', directR: r, directC: c, directValue: value, directTotal: directSum },
        {
          detail: `directSum += ${r} + ${c} + 1 = ${value}. Running direct sum: ${directSum}.`,
        },
      );
    }
  }

  const allMatch = gaussSum === rowMethodSum && rowMethodSum === directSum;
  tr.push(
    `All three methods agree: ${directSum}`,
    {
      n,
      phase: 'done',
      directTotal: directSum,
      gaussTotal: gaussSum,
      gaussFormula,
      gaussOffDiagonal: gaussOff,
      gaussDiag,
      rowTotal,
      rowMethodSum,
      firstRow,
      directSum,
    },
    {
      detail: `Gauss pairing = ${gaussSum}, row method = ${rowMethodSum}, direct check = ${directSum}. ${
        n === 10
          ? 'This matches the original Java output (1000 | 1000 | 1000).'
          : `For n = ${n} every method gives n³ = ${n * n * n}; the Java file only ran n = 10.`
      }`,
      important: true,
    },
  );

  const javaOutput = `  Gauss pairing: ${gaussSum} | Row method: ${rowMethodSum} | Direct check: ${directSum}`;

  const frames = tr.finish();
  return {
    ...frames,
    answer: `${directSum}`,
    answerLabel: `Sum of the ${n} × ${n} table`,
    summary: `Gauss pairing (${gaussSum}), the row formula (${rowMethodSum}) and direct cell-by-cell addition (${directSum}) all give ${directSum}${allMatch ? '.' : ' — methods disagree.'}`,
    checks: [
      { label: 'Gauss pairing = direct sum', value: `${gaussSum} = ${directSum}`, ok: gaussSum === directSum },
      { label: 'Row method = direct sum', value: `${rowMethodSum} = ${directSum}`, ok: rowMethodSum === directSum },
      { label: 'Closed form ((n²−n)/2)·2n + n²', value: `${gaussFormula}`, ok: gaussFormula === gaussSum },
    ],
    metrics: [
      { label: 'Gauss pairing', value: gaussSum },
      { label: 'Row method', value: rowMethodSum },
      { label: 'Direct check', value: directSum },
      { label: 'First-row sum', value: firstRow },
      { label: 'Cells added', value: n * n },
    ],
    explanation: [
      'The table entry in row r, column c (both 0-based) is r + c + 1. So the table is symmetric across its main diagonal.',
      'Gauss pairing: every off-diagonal cell (r, c) is paired with its mirror (c, r). Their sum is 2(r + c + 1). Adding one pair per unordered pair of indices covers all off-diagonal cells once.',
      `The remaining diagonal cells are 1, 3, 5, …, ${2 * n - 1}, summing to n² = ${gaussDiag}. Together with the off-diagonal total ${gaussOff}, the sum is ${gaussSum}.`,
      `Row method: the first row sums to firstRow = n(n + 1)/2 = ${firstRow}. Row r adds r to each of its n entries, so its sum is firstRow + n·r. Summing all rows gives n·firstRow + n·n(n − 1)/2 = ${rowMethodSum}.`,
      `Direct addition walks the table with the original double loop and accumulates every r + c + 1, confirming ${directSum}. The general result is n³.`,
      n === 10
        ? 'The Java constants 20 and 10 in ((n*n - n)/2)*20 + n*10 are 2n and n for n = 10, so the original expression and the generalised one are identical here.'
        : `Translation note: the Java code hardcoded coefficients 20 and 10 that equal 2n and n only when n = 10. To keep Gauss pairing correct for n = ${n} the closed form uses 2n and n². Row method and direct loop are unchanged.`,
    ],
    javaOutput,
  };
}

export const p09: PuzzleLogic<P9Draft, P9Input> = {
  defaultDraft: { n: 10 },
  presets: [
    { label: 'Small table (n = 4)', draft: { n: 4 } },
    { label: 'Larger table (n = 12)', draft: { n: 12 } },
  ],
  parse,
  solve,
};
