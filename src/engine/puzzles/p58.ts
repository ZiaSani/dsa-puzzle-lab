// Book puzzle 58 — Sorting Once, Sorting Twice
// Shuffle a 52-card deck into a 4 x 13 array, sort every row by (rank, suit),
// then sort every column by the same order. Claim: every row is now sorted, so
// sorting the rows again needs 0 swaps. This follows from the order-statistics
// property: if a_j <= b_j for all j then the i-th smallest of A is <= the i-th
// smallest of B. The trace performs the actual sorts and counts row inversions.
import type { PuzzleLogic } from '../types';
import type { GridCell, Tone, ViewSpec } from '../bookView';
import { reqInt, rng, shuffle } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P58Draft = { seed: number };
export type P58Input = { seed: number };

type Card = { rank: number; suit: number };

const SUITS = ['♣', '♦', '♥', '♠'];
const SUIT_NAMES = ['clubs', 'diamonds', 'hearts', 'spades'];
const SUIT_TONES: Tone[] = ['muted', 'sky', 'rose', 'violet'];

function parse(draft: P58Draft): P58Input {
  return { seed: reqInt(draft.seed, 'shuffle seed', 1, 9999) };
}

function rankLabel(r: number): string {
  return r === 1 ? 'A' : r === 11 ? 'J' : r === 12 ? 'Q' : r === 13 ? 'K' : String(r);
}

function key(c: Card): number {
  return c.rank * 4 + c.suit;
}

function cardName(c: Card): string {
  return `${rankLabel(c.rank)}${SUITS[c.suit]}`;
}

function countRowInversions(rows: Card[][]): number {
  let inv = 0;
  for (const row of rows) {
    for (let j = 0; j + 1 < row.length; j++) if (key(row[j]) > key(row[j + 1])) inv++;
  }
  return inv;
}

function sortLine(line: Card[]): Card[] {
  return [...line].sort((a, b) => key(a) - key(b));
}

function gridView(rows: Card[][], title: string, highlight: [number, number][], note: string, rowSorts: number, colSorts: number): ViewSpec {
  const cells: GridCell[][] = rows.map((row) =>
    row.map((c) => ({ text: `${rankLabel(c.rank)}${SUITS[c.suit]}`, tone: SUIT_TONES[c.suit], dim: false })),
  );
  return {
    kind: 'grid',
    label: title,
    cells,
    highlight,
    cellSize: 'xs',
    stats: [
      { label: 'Row sorts done', value: `${rowSorts} / 4` },
      { label: 'Column sorts done', value: `${colSorts} / 13` },
      { label: 'Row inversions now', value: countRowInversions(rows) },
      { label: 'Cards', value: 52 },
    ],
    note,
  };
}

function solve(input: P58Input) {
  const tr = new BookTrace();
  const deck: Card[] = [];
  for (let rank = 1; rank <= 13; rank++) for (let suit = 0; suit < 4; suit++) deck.push({ rank, suit });
  const rand = rng((input.seed * 2654435761) >>> 0);
  const shuffled = shuffle(deck, rand);
  let rows: Card[][] = Array.from({ length: 4 }, (_, r) => shuffled.slice(r * 13, (r + 1) * 13).map((c) => ({ ...c })));
  const initialInv = countRowInversions(rows);

  tr.push(
    'Shuffled deck: 4 rows × 13 columns',
    gridView(rows, `Shuffled deck (seed ${input.seed})`, [], 'Suits in tie-break order: ♣ clubs < ♦ diamonds < ♥ hearts < ♠ spades. Cards are compared by rank first, then by suit.', 0, 0),
    `Deal the shuffled 52-card deck into 4 rows of 13. Rows have ${initialInv} adjacent inversions right now. Step 1: sort each row by (rank, suit).`,
    true,
  );

  const rowSorts: string[] = [];
  for (let r = 0; r < 4; r++) {
    rows[r] = sortLine(rows[r]);
    rowSorts.push(rows[r].map(cardName).join(' '));
    tr.push(
      `Sort row ${r + 1} by rank, then suit`,
      gridView(rows, `Rows 1–${r + 1} sorted`, Array.from({ length: 13 }, (_, c) => [r, c] as [number, number]), `Row ${r + 1} is now nondecreasing in rank, with ties broken ♣ < ♦ < ♥ < ♠.`, r + 1, 0),
      `After sorting row ${r + 1}: ${rows[r].map(cardName).join(', ')}.`,
    );
  }

  const before = rows.map((row) => [...row]);
  for (let c = 0; c < 13; c++) {
    const col = sortLine(rows.map((row) => row[c]));
    for (let r = 0; r < 4; r++) rows[r][c] = col[r];
    tr.push(
      `Sort column ${c + 1} top to bottom`,
      gridView(rows, `Columns 1–${c + 1} sorted`, [0, 1, 2, 3].map((r) => [r, c] as [number, number]), `Column ${c + 1} was sorted by (rank, suit): ${col.map(cardName).join(' < ')}. Rows are rebuilt from the smallest card at the top to the largest at the bottom.`, 4, c + 1),
      c < 4
        ? `Column ${c + 1}: values ${col.map(cardName).join(', ')} placed from top to bottom.`
        : `Column ${c + 1} sorted. The order-statistics theorem now guarantees every row is sorted.`,
    );
  }

  const inv = countRowInversions(rows);
  const colSorted = Array.from({ length: 13 }, (_, c) => [0, 1, 2, 3].every((r) => r === 0 || key(rows[r - 1][c]) <= key(rows[r][c]))).every(Boolean);
  const rowSorted = rows.every((row) => row.every((c, j) => j === 0 || key(row[j - 1]) <= key(c)));
  const unique = new Set(rows.flat().map(key)).size === 52;
  // Order-statistics witness: after sorting, column c's i-th smallest card is ≤ column c+1's i-th smallest card.
  const sortedCols = Array.from({ length: 13 }, (_, c) => sortLine(before.map((row) => row[c])));
  const dominated = Array.from({ length: 12 }, (_, c) => [0, 1, 2, 3].every((i) => key(sortedCols[c][i]) <= key(sortedCols[c + 1][i]))).every(Boolean);

  tr.push(
    'Sort the rows again: 0 pairs need swapping',
    {
      kind: 'grid',
      label: 'After sorting rows, then columns: every row is sorted',
      cells: rows.map((row) => row.map((c) => ({ text: `${rankLabel(c.rank)}${SUITS[c.suit]}`, tone: SUIT_TONES[c.suit] }))),
      highlight: rows.flatMap((row, r) => row.map((_, c) => [r, c] as [number, number])),
      cellSize: 'xs',
      stats: [
        { label: 'Row inversions after column pass', value: inv },
        { label: 'Swaps needed to re-sort rows', value: inv },
        { label: 'Initial row inversions', value: initialInv },
        { label: 'Rows sorted after column pass', value: rowSorted ? 'all 4' : 'no' },
      ],
      note: 'Read each row left to right: ranks never decrease, and equal ranks appear in suit order ♣ < ♦ < ♥ < ♠. The answer is 0.',
    },
    `After the 13 column sorts, every row is sorted: row inversions = ${inv}. So re-sorting the rows needs ${inv} adjacent swaps — the surprising answer is zero, regardless of the shuffle.`,
    true,
  );

  return bookResult(tr, {
    answer: '0 pairs — the rows are already sorted',
    answerLabel: 'Pairs to swap when sorting rows again',
    summary: `After sorting each row by (rank, suit) and then each column, every row is automatically sorted. Sorting the rows again therefore needs 0 swaps (0 adjacent pairs out of order), for every initial shuffle. This run: ${initialInv} row inversions before the column pass, ${inv} after.`,
    checks: [
      check('All 52 cards are distinct and present', `${new Set(rows.flat().map(key)).size} / 52`, unique),
      check('Every column is sorted after the column pass', colSorted ? 'yes' : 'no', colSorted),
      check('Every row is sorted after the column pass', rowSorted ? 'yes' : 'no', rowSorted),
      check('Order-statistics witness: i-th smallest of column j ≤ that of column j+1', dominated ? 'holds for all 12 adjacent column pairs' : 'fails', dominated),
      check('Row inversions = pairs needing swaps = 0', `${inv}`, inv === 0),
    ],
    metrics: [
      { label: 'Shuffle seed', value: input.seed },
      { label: 'Row inversions initially', value: initialInv },
      { label: 'Row sorts', value: 4 },
      { label: 'Column sorts', value: 13 },
      { label: 'Pairs to swap on re-sorting rows', value: inv },
    ],
    explanation: [
      'Key order-statistics lemma: let A and B be two n-element sequences with a_j ≤ b_j for every position j. Then the i-th smallest element of A is ≤ the i-th smallest element of B. Proof: let b* be the i-th smallest element of B, located at position j. In B there are at least i elements ≤ b* (those smaller than it plus itself). At the same positions in A there are i elements ≤ their B-counterparts ≤ b*. So A has at least i elements ≤ b*, which forces its i-th smallest element to be ≤ b*.',
      'Now fix any two columns k < l immediately after the row-sorting step. Each row was sorted by (rank, suit), so in every row the card in column k is ≤ the card in column l. Apply the lemma with A = column k and B = column l, n = 4: the i-th smallest card of column k is ≤ the i-th smallest card of column l.',
      'The column-sorting step puts exactly the i-th smallest card of each column into row i. So in every row i, the card in column k is ≤ the card in column l. Since k < l were arbitrary, each row is nondecreasing from left to right.',
      'A sequence with no adjacent inversion is already sorted. Bubble sort performs exactly one adjacent swap per inversion, so the number of swaps needed to sort the rows again is the number of inversions — which is 0.',
      'The lemma needs the same total order in both steps, including the tie-break among equal ranks: here clubs < diamonds < hearts < spades. With a different (but fixed) tie-break the argument is unchanged.',
      `This run starts with ${initialInv} row inversions in the shuffled deal and ends with ${inv}. The order-statistics witness (column c's i-th smallest ≤ column c+1's i-th smallest, for every c and i) is ${dominated ? 'satisfied' : 'not satisfied'} on this deck.`,
      'Complexity: 4 row sorts of 13 cards and 13 column sorts of 4 cards — O(4·13 log 13 + 13·4 log 4) comparisons, then O(52) to verify the rows.',
    ],
    javaOutput: [
      `  seed = ${input.seed}`,
      `  initial row inversions = ${initialInv}`,
      ...rowSorts.map((r, i) => `  row ${i + 1} sorted: ${r}`),
      ...rows.map((row, i) => `  final row ${i + 1}: ${row.map(cardName).join(' ')}`),
      `  row inversions after column sorts = ${inv}`,
      `  pairs to swap when sorting rows again = ${inv}`,
    ].join('\n'),
  });
}

export const p58: PuzzleLogic<P58Draft, P58Input> = {
  defaultDraft: { seed: 7 },
  presets: [
    { label: 'Default shuffle (seed 7)', draft: { seed: 7 } },
    { label: 'Another shuffle (seed 42)', draft: { seed: 42 } },
    { label: 'Another shuffle (seed 2024)', draft: { seed: 2024 } },
  ],
  parse,
  solve,
};
