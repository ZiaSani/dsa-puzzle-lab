// Puzzle 5 — Row and Column Exchanges
// Java: Assignment3Puzzles.solveRowColumnExchanges() + sameLineSets()
// Translation notes:
//  - Original is fixed to 4x4. originalGrid stays fixed to 1..16 row-major; the target
//    grid is configurable so the sameLineSets() invariant can be tested on YES and NO cases.
//  - sameLineSets() sorts each row/column, stores the sorted lines as strings, sorts the
//    lists of strings and compares. That exact procedure is traced step by step.
import { InputError, TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export const ORIGINAL_GRID = [
  [1, 2, 3, 4],
  [5, 6, 7, 8],
  [9, 10, 11, 12],
  [13, 14, 15, 16],
];

export const JAVA_TARGET = [
  [12, 10, 11, 9],
  [16, 14, 5, 13],
  [8, 6, 7, 15],
  [4, 2, 3, 1],
];

// Row order [2,0,3,1], column order [1,3,0,2] applied to the original grid.
const YES_TARGET = [
  [10, 12, 9, 11],
  [2, 4, 1, 3],
  [14, 16, 13, 15],
  [6, 8, 5, 7],
];

// Swap two entries inside row 1: the row set survives, but the column sets break.
const ENTRY_SWAP_TARGET = [
  [2, 1, 3, 4],
  [5, 6, 7, 8],
  [9, 10, 11, 12],
  [13, 14, 15, 16],
];

export type P5Draft = { target: number[][] };
export type P5Input = { original: number[][]; target: number[][] };

type Mode = 'rows' | 'columns';

type P5State = {
  phase: 'init' | 'line' | 'verdict' | 'done';
  mode: Mode;
  lineIndex: number; // 0..3 active line, 4 = verdict
  rawA?: number[];
  rawB?: number[];
  sortedA?: number[];
  sortedB?: number[];
  match?: boolean;
  listA: string[];
  listB: string[];
  rowResult?: boolean;
  colResult?: boolean;
  /** Attached to every finished frame for the visualizer (display only). */
  original?: number[][];
  target?: number[][];
};

const cloneGrid = (g: number[][]) => g.map((row) => [...row]);

function parse(draft: P5Draft): P5Input {
  const target = draft.target;
  if (!Array.isArray(target) || target.length !== 4 || target.some((row) => !Array.isArray(row) || row.length !== 4)) {
    throw new InputError('The target grid must be a 4 × 4 matrix.');
  }
  const seen = new Set<number>();
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const v = target[r][c];
      if (typeof v !== 'number' || Number.isNaN(v)) throw new InputError(`Row ${r + 1}, column ${c + 1} is empty — every cell needs a number.`);
      if (!Number.isInteger(v) || v < 1 || v > 16) throw new InputError(`Cell (${r + 1}, ${c + 1}) must be a whole number from 1 to 16.`);
      if (seen.has(v)) throw new InputError(`The number ${v} appears more than once. Row/column exchanges never change the 16 values, so the target must be a permutation of 1–16.`);
      seen.add(v);
    }
  }
  return { original: cloneGrid(ORIGINAL_GRID), target: cloneGrid(target) };
}

function solve(input: P5Input): SolveOutput {
  const { original, target } = input;
  const tr = new TraceCollector();

  // local trace accumulator
  const acc: P5State = {
    phase: 'init',
    mode: 'rows',
    lineIndex: -1,
    listA: [],
    listB: [],
  };
  tr.push('Prepare the invariant check', { ...acc, listA: [], listB: [] }, {
    detail: 'sameLineSets(original, target, checkRows) compares the multiset of sorted lines. First rows, then columns.',
  });

  const rowFlag = { value: undefined as boolean | undefined };

  const runMode = (mode: Mode): boolean => {
    const listA: string[] = [];
    const listB: string[] = [];
    for (let i = 0; i < 4; i++) {
      const lineA: number[] = [];
      const lineB: number[] = [];
      for (let j = 0; j < 4; j++) {
        lineA.push(mode === 'rows' ? original[i][j] : original[j][i]);
        lineB.push(mode === 'rows' ? target[i][j] : target[j][i]);
      }
      const sortedA = [...lineA].sort((a, b) => a - b);
      const sortedB = [...lineB].sort((a, b) => a - b);
      const sa = `[${sortedA.join(', ')}]`;
      const sb = `[${sortedB.join(', ')}]`;
      listA.push(sa);
      listB.push(sb);
      tr.push(
        `${mode === 'rows' ? 'Row' : 'Column'} ${i + 1}: sort both lines`,
        {
          phase: 'line',
          mode,
          lineIndex: i,
          rawA: lineA,
          rawB: lineB,
          sortedA,
          sortedB,
          match: sa === sb,
          listA: [...listA],
          listB: [...listB],
          rowResult: mode === 'rows' ? undefined : rowFlag.value,
        },
        {
          detail: sortedA.join(', ') === sortedB.join(', ') ? `Both lines contain the same numbers: ${sa}.` : `Different multisets: original → ${sa}, target → ${sb}.`,
        },
      );
    }
    // Java sorts the lists of signature strings before equals().
    const finalA = [...listA].sort();
    const finalB = [...listB].sort();
    const equal = finalA.length === finalB.length && finalA.every((v, i) => v === finalB[i]);
    tr.push(
      `${mode === 'rows' ? 'Row' : 'Column'} signatures: ${equal ? 'match' : 'differ'}`,
      {
        phase: 'verdict',
        mode,
        lineIndex: 4,
        listA: finalA,
        listB: finalB,
        match: equal,
        rowResult: mode === 'rows' ? equal : rowFlag.value,
        colResult: mode === 'columns' ? equal : undefined,
      },
      {
        detail: `Sorted signature lists compared with equals(): [${finalA.join(', ')}] vs [${finalB.join(', ')}] → ${equal}.`,
        important: true,
      },
    );
    return equal;
  };

  // First row check. Keep lists reset when moving to columns.
  const rowEqual = runMode('rows');
  rowFlag.value = rowEqual;
  acc.rowResult = rowEqual;
  const colEqual = runMode('columns');
  acc.colResult = colEqual;

  const answerYes = rowEqual && colEqual;
  tr.push(
    `Answer: ${answerYes ? 'YES' : 'NO'}`,
    {
      phase: 'done',
      mode: 'columns',
      lineIndex: 4,
      listA: [],
      listB: [],
      rowResult: rowEqual,
      colResult: colEqual,
    },
    {
      detail: `Row sets preserved: ${rowEqual} (${rowEqual ? '✓' : '✗'}) · Column sets preserved: ${colEqual} (${colEqual ? '✓' : '✗'}) → ${answerYes ? 'YES' : 'NO'}.`,
      important: true,
    },
  );

  const javaOutput = [
    `  Row sets preserved: ${rowEqual}`,
    `  Column sets preserved: ${colEqual}`,
    `Answer: ${answerYes ? 'YES' : 'NO'}`,
  ].join('\n');

  const rawFrames = tr.finish();
  const origSnap = cloneGrid(original);
  const targetSnap = cloneGrid(target);
  const frames = {
    ...rawFrames,
    frames: rawFrames.frames.map((f) => ({ ...f, state: { ...f.state, original: origSnap, target: targetSnap } })),
  };
  return {
    ...frames,
    answer: answerYes ? 'YES' : 'NO',
    answerLabel: 'Reachable by row/column exchanges?',
    summary: answerYes
      ? 'Both the row sets and the column sets are preserved, so the target can be obtained by exchanging rows and columns.'
      : `Row sets preserved: ${rowEqual}; column sets preserved: ${colEqual}. At least one invariant fails, so the target cannot be reached by row and column exchanges alone.`,
    checks: [
      { label: 'Row sets preserved', value: String(rowEqual), ok: rowEqual },
      { label: 'Column sets preserved', value: String(colEqual), ok: colEqual },
      { label: 'All 16 values still present', value: 'permutation of 1–16', ok: true },
    ],
    metrics: [
      { label: 'Row sets match', value: String(rowEqual) },
      { label: 'Column sets match', value: String(colEqual) },
      { label: 'Lines compared', value: 8, hint: '4 rows + 4 columns' },
      { label: 'Answer', value: answerYes ? 'YES' : 'NO' },
    ],
    explanation: [
      'Exchanging two rows only reorders whole rows; each row keeps its exact set of four numbers, so the multiset of sorted row sets is invariant under row exchanges.',
      'Exchanging two columns permutes entries within every row, so the sorted row sets are still unchanged — and for the same reason the multiset of sorted column sets is unchanged by column exchanges.',
      'Therefore both invariants must match for the target to be reachable: (1) the multiset of row sets and (2) the multiset of column sets.',
      `Row sets: ${rowEqual ? 'match' : 'do not match'}. Column sets: ${colEqual ? 'match' : 'do not match'}. ${answerYes ? 'Both hold, so the answer is YES.' : 'Because at least one fails, the answer is NO.'}`,
    ],
    javaOutput,
  };
}

export const p05: PuzzleLogic<P5Draft, P5Input> = {
  defaultDraft: { target: cloneGrid(JAVA_TARGET) },
  presets: [
    { label: 'Java target (NO)', draft: { target: cloneGrid(JAVA_TARGET) } },
    { label: 'Row + column shuffle (YES)', draft: { target: cloneGrid(YES_TARGET) } },
    { label: 'Swap two entries in row 1 (NO)', draft: { target: cloneGrid(ENTRY_SWAP_TARGET) } },
  ],
  parse,
  solve,
};
