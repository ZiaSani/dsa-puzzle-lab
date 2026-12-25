// Book puzzle 60 — Squaring a Coin Triangle
// Rows hold 1, 3, ..., 2n-1 coins (n^2 coins in total). Rearrange into an
// n x n square by moving as few coins as possible. Each move may take one coin
// from a row longer than n and place it in a row shorter than n, so the
// minimum is M(n) = floor(n/2)*ceil(n/2). Algorithm: for j = 1..floor(n/2),
// move n - (2j - 1) coins from the row of length 2n - (2j - 1) to the row of
// length 2j - 1. Number of minimum squares: 3 for n = 2, 2 for even n > 2,
// 1 for odd n > 1.
import type { PuzzleLogic } from '../types';
import type { GridCell, ViewSpec } from '../bookView';
import { reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P60Draft = { n: number };
export type P60Input = { n: number };

function parse(draft: P60Draft): P60Input {
  return { n: reqInt(draft.n, 'n (triangle size)', 2, 12) };
}

function solutionCount(n: number): number {
  if (n === 2) return 3;
  return n % 2 === 0 ? 2 : 1;
}

function triangleView(rows: number[], n: number, moves: number, target: number, src: number, dst: number, note: string): ViewSpec {
  const cols = 2 * n - 1;
  const cells: GridCell[][] = rows.map((len, r) =>
    Array.from({ length: cols }, (_, c) => {
      if (c >= len) return '';
      const hl = r === src || r === dst;
      return { text: '●', tone: r === src ? 'amber' : r === dst ? 'acid' : 'muted', ring: hl && c === len - 1 };
    }),
  );
  return {
    kind: 'grid',
    label: `Coin rows (each row should end with n = ${n} coins)`,
    cells,
    rowLabels: rows.map((len, r) => `row ${r + 1}: ${len}`),
    highlight: src >= 0 ? rows.map((_, r) => r).filter((r) => r === src || r === dst).flatMap((r) => Array.from({ length: Math.min(rows[r], cols) }, (_, c) => [r, c] as [number, number])) : [],
    cellSize: n > 8 ? 'sm' : 'md',
    stats: [
      { label: 'Moves', value: `${moves} / ${target}` },
      { label: 'Coins', value: rows.reduce((a, b) => a + b, 0) },
      { label: 'Source row length', value: src >= 0 ? rows[src] + 1 : '—' },
      { label: 'Destination row length', value: dst >= 0 ? rows[dst] : '—' },
    ],
    note,
  };
}

function solve(input: P60Input) {
  const n = input.n;
  const tr = new BookTrace();
  const rows = Array.from({ length: n }, (_, r) => 2 * r + 1);
  const target = Math.floor(n / 2) * Math.ceil(n / 2);
  const squares = solutionCount(n);

  tr.push(
    'Triangle rows: 1, 3, …, 2n − 1 coins',
    triangleView(rows, n, 0, target, -1, -1, `Total coins = 1 + 3 + … + (2n − 1) = n² = ${n * n}. Every row of the final n × n square must hold exactly ${n} coins. Rows longer than ${n} are overfull; rows shorter than ${n} are underfull.`),
    `Triangle of side n = ${n}. Exactly floor(n/2) = ${Math.floor(n / 2)} rows are overfull (lengths ${n + 1}…${2 * n - 1}) and the same number are underfull. One coin move can fix one coin in an overfull row and one hole in an underfull row, so at least M(n) = floor(n/2)·ceil(n/2) = ${target} moves are needed.`,
    true,
  );

  let moves = 0;
  let legalEveryMove = true;
  const logMoves: string[] = [];
  const firstMoves: number[] = [];
  for (let j = 1; j <= Math.floor(n / 2); j++) {
    const src = n - j; // 0-based row with initial length 2n - (2j - 1) = 2(n-j)+1
    const dst = j - 1; // 0-based row with initial length 2j - 1
    const amount = n - (2 * j - 1);
    if (j <= 3) firstMoves.push(amount);
    for (let k = 0; k < amount; k++) {
      if (!(rows[src] > n && rows[dst] < n)) legalEveryMove = false;
      rows[src]--;
      rows[dst]++;
      moves++;
      logMoves.push(`row ${src + 1} -> row ${dst + 1}`);
      tr.push(
        `Move ${moves}: row ${src + 1} (${rows[src] + 1} → ${rows[src]}) → row ${dst + 1} (${rows[dst] - 1} → ${rows[dst]})`,
        triangleView(rows, n, moves, target, src, dst, `Moving n − (2j − 1) = ${amount} coin${amount === 1 ? '' : 's'} from the row that starts with ${2 * n - (2 * j - 1)} coins to the row that starts with ${2 * j - 1} coins. ${k + 1} of ${amount} done.`),
        `Take a coin from overfull row ${src + 1} (length ${2 * n - 2 * (j - 1) - 1} initially) and place it in underfull row ${dst + 1} (length ${2 * j - 1} initially). Row ${dst + 1} needs ${amount} coins; row ${src + 1} has exactly ${amount} to spare.`,
        moves === target,
      );
    }
  }

  const allN = rows.every((r) => r === n);
  const totalCoins = rows.reduce((a, b) => a + b, 0);
  const firstFormula = Array.from({ length: Math.floor(n / 2) }, (_, i) => n - (2 * i + 1)).reduce((a, b) => a + b, 0);

  tr.push(
    `Square complete after ${moves} moves`,
    {
      kind: 'grid',
      label: `${n} × ${n} square`,
      cells: Array.from({ length: n }, () => Array.from({ length: n }, () => ({ text: '●', tone: 'acid' as const }))),
      cellSize: n > 8 ? 'sm' : 'md',
      stats: [
        { label: 'Moves made', value: moves },
        { label: 'Minimum M(n) = ⌊n/2⌋⌈n/2⌉', value: target },
        { label: 'Minimum-move squares', value: squares },
        { label: 'Coins in square', value: n * n },
      ],
      note: `All rows have length ${n}: an n × n square of ${n * n} coins. The triangle can be squared in ${squares} distinct minimum-move wa${squares === 1 ? 'y' : 'ys'} (book count): ${n === 2 ? 'three' : n % 2 === 0 ? 'two (the symmetric even-n mirror pair)' : 'one (the odd-n solution is self-symmetric)'}.`,
    },
    `Every row now holds n = ${n} coins, forming the square. Moved floor(n/2)·ceil(n/2) = ${target} coins, the lower bound from the number of overfull rows.`,
    true,
  );

  return bookResult(tr, {
    answer: `${target} coin${target === 1 ? '' : 's'} moved · ${squares} minimum-move square${squares === 1 ? '' : 's'}`,
    answerLabel: 'Minimum coins to move',
    summary: `A triangle of side n has k² coins in total and rows 1, 3, …, 2n − 1. Pairing the ⌊n/2⌋ overfull rows with the ⌊n/2⌋ underfull rows, moving n − (2j − 1) coins from row 2n − 2j + 1 to row 2j − 1 for j = 1..⌊n/2⌋ needs M(n) = ⌊n/2⌋⌈n/2⌉ = ${target} moves, and this is minimal. Number of distinct minimum-move squares: ${squares}.`,
    checks: [
      check('Total coins still n²', `${totalCoins} = ${n * n}`, totalCoins === n * n),
      check('Every row has n coins', rows.join(', '), allN),
      check('Moves = floor(n/2)·ceil(n/2)', `${moves} = ${target}`, moves === target),
      check('Moves = sum of overfull excess', `${moves} = ${firstFormula}`, moves === firstFormula),
      check('Every move takes from an overfull and fills an underfull row', `${moves} moves`, legalEveryMove),
    ],
    metrics: [
      { label: 'Triangle side n', value: n },
      { label: 'Total coins', value: n * n },
      { label: 'Overfull rows', value: Math.floor(n / 2) },
      { label: 'Minimum moves M(n)', value: target },
      { label: 'Minimum-move squares', value: squares },
    ],
    explanation: [
      'Count coins: the rows 1, 3, …, 2n − 1 sum to n², and an n × n square also contains n² coins. So in the final square every row must contain exactly n coins.',
      'Rows longer than n (lengths n + 1, …, 2n − 1) are overfull; rows shorter than n are underfull. Moving a single coin can reduce the total excess by at most 1, and each move repairs at most one coin in an overfull row and one hole in an underfull row.',
      'Algorithm: for j = 1, 2, …, ⌊n/2⌋, move n − (2j − 1) coins from the row of length 2n − (2j − 1) into the row of length 2j − 1. Then that underfull row reaches n, and the overfull row drops to n. For example with n = 4: move 3 coins from row 7 to row 1, then 1 coin from row 5 to row 3.',
      'The number of moves is M(n) = Σ_{j=1}^{⌊n/2⌋} (n − 2j + 1) = ⌊n/2⌋·n − ⌊n/2⌋² = ⌊n/2⌋·⌈n/2⌉. Since every overfull row has exactly that many excess coins in total, no method can use fewer moves.',
      'Alternative squares: one could instead build the square on lines parallel to a leg using the odd-numbered lines; that moves all coins in even lines, (n − 1)n/2 coins, more than M(n) for n > 2. For n = 2 it ties (M(2) = 1) and gives the third solution.',
      'Counting minimum solutions: for odd n the pairing of overfull and underfull rows is forced and yields a single self-symmetric square; for even n there are two mirror-image squares; for n = 2 there is additionally the leg-parallel square, giving three.',
      `For n = ${n}: M(${n}) = ${Math.floor(n / 2)} × ${Math.ceil(n / 2)} = ${target} moves, and the trace moved exactly ${moves} coins from overfull rows to underfull rows to produce a full ${n} × ${n} square.`,
      'Complexity: O(M(n)) = O(n²) coin moves, which is optimal in the number of moves; O(n) space for the row lengths.',
    ],
    javaOutput: [
      `  n = ${n}, coins = ${n * n}`,
      `  initial row lengths: ${Array.from({ length: n }, (_, r) => 2 * r + 1).join(' ')}`,
      ...Array.from({ length: Math.floor(n / 2) }, (_, i) => {
        const j = i + 1;
        const amount = n - (2 * j - 1);
        return `  move ${amount} coin(s) from row ${n - j + 1} (length ${2 * n - (2 * j - 1)}) to row ${j} (length ${2 * j - 1})`;
      }),
      `  minimum moves M(${n}) = floor(${n}/2) * ceil(${n}/2) = ${target}`,
      `  minimum-move squares: ${squares}`,
    ].join('\n'),
  });
}

export const p60: PuzzleLogic<P60Draft, P60Input> = {
  defaultDraft: { n: 4 },
  presets: [
    { label: 'Default (n = 4 → 4 moves)', draft: { n: 4 } },
    { label: 'Book S3 triangle (n = 3 → 2 moves)', draft: { n: 3 } },
    { label: 'Even n = 5 → 6 moves', draft: { n: 5 } },
    { label: 'Smallest case (n = 2 → 1 move, 3 squares)', draft: { n: 2 } },
    { label: 'Larger triangle (n = 8 → 16 moves)', draft: { n: 8 } },
  ],
  parse,
  solve,
};
