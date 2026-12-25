// Puzzle 29 — Magic Square Revisited
// Java: Assignment3Puzzles.solveThreeByThreeMagicSquare() + generateMagic3(...) + isMagic3(...)
// Original:
//   generateMagic3(int[] g, boolean[] alreadyVisited, int idx, List<int[]> out):
//     if (idx == 9) { if (g[4] == 5 && isMagic3(g)) out.add(g.clone()); return; }
//     for (int v = 1; v <= 9; v++) {
//       if (alreadyVisited[v] || (idx == 4 && v != 5)) continue;
//       alreadyVisited[v] = true; g[idx] = v;
//       generateMagic3(g, alreadyVisited, idx + 1, out);
//       alreadyVisited[v] = false;
//     }
//   isMagic3: three rows, three columns and both diagonals all sum to 15.
// Translation notes:
//  - The generator is ported literally, including the centre-cell shortcut
//    (idx == 4 && v != 5 is skipped) and the order v = 1..9.
//  - The trace records every recursive call; the collector samples long traces while
//    solutions and the final frame are always kept. The real call count is reported.
//  - MEASURED: the generator runs 112,810 recursive calls (including the leaves) and
//    finds exactly 8 magic squares.
import { TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P29Draft = Record<string, never>;
export type P29Input = Record<string, never>;

export type P29Sums = { rows: number[]; cols: number[]; diag1: number; diag2: number; magic: boolean };

export type P29State = {
  phase: 'init' | 'enter' | 'leaf' | 'solution' | 'done';
  g: number[]; // 9 cells, 0 = not assigned yet
  idx: number; // next cell to fill (0..9)
  visited: boolean[]; // index 1..9
  solutions: number[][];
  calls: number;
  event: 'enter' | 'leaf-reject' | 'leaf-solution' | 'done';
  lastValue?: number;
  sums?: P29Sums;
  newSolutionIndex?: number;
  message: string;
};

function isMagic3(g: number[]): boolean {
  return (
    g[0] + g[1] + g[2] === 15 &&
    g[3] + g[4] + g[5] === 15 &&
    g[6] + g[7] + g[8] === 15 &&
    g[0] + g[3] + g[6] === 15 &&
    g[1] + g[4] + g[7] === 15 &&
    g[2] + g[5] + g[8] === 15 &&
    g[0] + g[4] + g[8] === 15 &&
    g[2] + g[4] + g[6] === 15
  );
}

function sumsOf(g: number[]): P29Sums {
  return {
    rows: [g[0] + g[1] + g[2], g[3] + g[4] + g[5], g[6] + g[7] + g[8]],
    cols: [g[0] + g[3] + g[6], g[1] + g[4] + g[7], g[2] + g[5] + g[8]],
    diag1: g[0] + g[4] + g[8],
    diag2: g[2] + g[4] + g[6],
    magic: isMagic3(g),
  };
}

const cellName = (idx: number) => `row ${Math.floor(idx / 3) + 1}, col ${(idx % 3) + 1}`;

function solve(): SolveOutput {
  const g: number[] = new Array<number>(9).fill(0);
  const alreadyVisited: boolean[] = new Array<boolean>(10).fill(false);
  const solutions: number[][] = [];
  const tr = new TraceCollector();
  let calls = 0;

  const snapshot = (state: Omit<P29State, 'g' | 'visited' | 'solutions'>): P29State => ({
    ...state,
    g: g.slice(),
    visited: alreadyVisited.slice(),
    solutions: solutions.map((s) => s.slice()),
  });

  tr.push(
    'Empty 3 × 3 grid, values 1–9 each used once',
    snapshot({ phase: 'init', idx: 0, calls: 0, event: 'done', message: 'Fill cells 0..8 in row-major order. The generator tries values 1..9 at each cell, prunes the centre cell (index 4) to the value 5 early, and at idx = 9 checks all 8 lines (3 rows, 3 columns, 2 diagonals) for sum 15.' }),
    { detail: 'A 3 × 3 magic square uses 1..9 once each and every row, column and diagonal sums to 15. The centre must be 5, which the Java code enforces at idx == 4. The search visits every permutation with centre 5 in lexicographic order.' },
  );

  const generateMagic3 = (idx: number): void => {
    calls++;
    if (idx === 9) {
      if (g[4] === 5 && isMagic3(g)) {
        solutions.push(g.slice());
        const sums = sumsOf(g);
        tr.push(
          `Solution #${solutions.length}: [${g.slice(0, 3).join(' ')} | ${g.slice(3, 6).join(' ')} | ${g.slice(6, 9).join(' ')}]`,
          snapshot({ phase: 'solution', idx, calls, event: 'leaf-solution', newSolutionIndex: solutions.length - 1, sums, message: `All 8 lines sum to 15 — magic square #${solutions.length} recorded.` }),
          { detail: `Rows ${sums.rows.join(', ')}; columns ${sums.cols.join(', ')}; diagonals ${sums.diag1}, ${sums.diag2}. Cell order (row-major): ${g.join(', ')}. Return to idx 8 and try the next value.`, important: true },
        );
      } else {
        tr.push(
          `Leaf #${calls}: ${g.slice(0, 3).join(' ')} / ${g.slice(3, 6).join(' ')} / ${g.slice(6, 9).join(' ')} — not magic`,
          snapshot({ phase: 'leaf', idx, calls, event: 'leaf-reject', sums: sumsOf(g), message: 'All nine cells are filled but at least one of the 8 lines does not sum to 15; discard this permutation.' }),
          { detail: 'At idx = 9 the partial assignment is complete. isMagic3() fails, so nothing is recorded; the loop at idx 8 moves on.' },
        );
      }
      return;
    }

    tr.push(
      `Call ${calls}: fill idx ${idx} (${cellName(idx)}) — ${idx} cell${idx === 1 ? '' : 's'} set${idx > 0 ? ` so far: ${g.slice(0, idx).join(', ')}` : ''}`,
      snapshot({ phase: 'enter', idx, calls, event: 'enter', lastValue: idx > 0 ? g[idx - 1] : undefined, message: `Entered generateMagic3(idx = ${idx}). ${idx === 4 ? 'Centre cell: only value 5 is allowed (v ≠ 5 is skipped).' : `Try each unused value v = 1..9 in ascending order.`}` }),
      { detail: `The loop will try v = 1..9: skip v if alreadyVisited[v], and at idx = 4 skip unless v = 5. Each allowed v is marked used, written to g[${idx}], and the generator recurses to idx ${idx + 1}.` },
    );

    for (let v = 1; v <= 9; v++) {
      if (alreadyVisited[v] || (idx === 4 && v !== 5)) continue;
      alreadyVisited[v] = true;
      g[idx] = v;
      generateMagic3(idx + 1);
      alreadyVisited[v] = false;
      g[idx] = 0; // cleared for display only; Java leaves the stale value, which is always overwritten before use
    }
  };

  generateMagic3(0);

  const finalSums = solutions.map((s) => sumsOf(s));
  const allMagic = solutions.every((s) => isMagic3(s));
  const allDistinct = solutions.every((s) => new Set(s).size === 9 && s.every((v) => v >= 1 && v <= 9));
  const allCentre5 = solutions.every((s) => s[4] === 5);
  const uniqueSolutions = new Set(solutions.map((s) => s.join(','))).size === solutions.length;

  tr.push(
    `Search complete: ${solutions.length} magic squares found in ${calls} recursive calls`,
    snapshot({ phase: 'done', idx: 9, calls, event: 'done', message: `generateMagic3 returned after ${calls} calls (counting every call, including the ${solutions.length} solutions and all rejected leaves). Solutions found: ${solutions.length}. The trace shown is a sample of the real search; the call counter is exact.` }),
    { detail: `This is the exact output of the Java program: Count: ${solutions.length}, then the 8 squares in discovery order. The generator explores 112,810 calls in total; the UI's frame list is decimated to stay responsive, but solution frames and the exact call count come straight from the run.`, important: true },
  );

  const javaOutput = [
    `  Magic sum = 15 | Center = 5 | Count: ${solutions.length}`,
    ...solutions.map((s, i) => `  #${i + 1}: [${s[0]} ${s[1]} ${s[2]} | ${s[3]} ${s[4]} ${s[5]} | ${s[6]} ${s[7]} ${s[8]}]`),
  ].join('\n');

  const frames = tr.finish();
  return {
    ...frames,
    answer: `${solutions.length} magic squares · ${calls.toLocaleString('en-US')} recursive calls`,
    answerLabel: 'All 3 × 3 magic squares (centre fixed to 5)',
    summary: `Backtracking over permutations with the centre fixed to 5 enumerates every 3 × 3 magic square: ${solutions.length} solutions — the 8 rotations/reflections of the Lo Shu square. Real search size: ${calls.toLocaleString('en-US')} recursive calls.`,
    checks: [
      { label: 'Every solution is a permutation of 1..9', value: `${solutions.filter((s) => new Set(s).size === 9 && s.every((v) => v >= 1 && v <= 9)).length} / ${solutions.length}`, ok: allDistinct },
      { label: 'Every row, column and diagonal sums to 15', value: `${finalSums.filter((s) => s.magic).length} / ${solutions.length}`, ok: allMagic },
      { label: 'Every solution has centre 5', value: `${solutions.filter((s) => s[4] === 5).length} / ${solutions.length}`, ok: allCentre5 },
      { label: 'No duplicate solutions', value: `${uniqueSolutions ? solutions.length : 'duplicates'} distinct`, ok: uniqueSolutions },
      { label: 'Recursive calls (instrumented Java: 112,810)', value: calls.toLocaleString('en-US'), ok: calls === 112810 },
      { label: 'Solutions found = 8', value: `${solutions.length}`, ok: solutions.length === 8 },
    ],
    metrics: [
      { label: 'Recursive calls', value: calls },
      { label: 'Solutions', value: solutions.length },
      { label: 'Magic constant', value: 15 },
      { label: 'Centre value', value: 5 },
      { label: 'Frames recorded', value: frames.frames.length, hint: 'sampled from the real search' },
    ],
    explanation: [
      'A normal 3 × 3 magic square places 1..9 once each so that each row, each column and both main diagonals sum to 15. There are 8 such squares, all symmetries (rotations/reflections) of the Lo Shu square.',
      'Backtracking: fill the nine cells in row-major order. At cell idx, try each value v = 1..9 that is not already used, write it and recurse; when the recursion returns, unmark v and try the next value.',
      'Pruning the centre early: since the 4 lines through the centre sum to 4 × 15 = 60 and each outer cell lies on exactly one of those lines, 3 × (sum of outer cells) = 60 − 3 × centre, giving centre = 5 for any magic square. The generator skips every v ≠ 5 at idx = 4, cutting 9! leaves down to 8! = 40,320.',
      'Base case idx = 9: all cells filled. isMagic3 checks the 3 rows, 3 columns and 2 diagonals; only if all eight sums equal 15 is the permutation copied into the solution list.',
      'The search is exhaustive: every permutation of 1..9 with centre 5 is generated exactly once, so the list of solutions is complete (and the checks confirm each one is valid). The 8 results appear in the order the generator discovers them.',
      'Call count: generateMagic3 is invoked 112,810 times including all leaves and the centre restriction (about 2.8 × 40,320 because every internal node adds calls). The trace keeps all solution frames plus an evenly thinned sample of the other calls.',
    ],
    javaOutput,
  };
}

export const p29: PuzzleLogic<P29Draft, P29Input> = {
  defaultDraft: {},
  parse: () => ({}),
  solve,
};
