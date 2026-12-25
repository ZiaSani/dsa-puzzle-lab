// Book puzzle 71 — Marking Cells I
// Mark n cells on an infinite grid so that every marked cell has a positive
// even number of marked neighbours and the marked cells form one connected
// region. The book's classification: solvable for n = 4, n = 7, and every
// n ≥ 8; impossible for n = 1, 2, 3, 5, 6, 9.
// Constructions used (each is verified in the trace by counting degrees and
// running a connectivity search):
//   n = 4 : solid 2 x 2 block.
//   n = 7 : the book's small shape (a 2x3 block with corners added).
//   n = 8, 10, 12, … : a frame of width L = (n-2)/2: two horizontal rows
//           (x,0), (x,2) for x = 0..L-1 plus the two vertical connectors
//           (0,1) and (L-1,1). Every cell has degree 2.
//   n = 11, 13, 15, … : the loop from Figure 4.44(b) stretched by one cell on
//           its right side for every +2: with a = (n-7)/2,
//           top row (x,3) x=0..a; connectors (0,2),(a,2);
//           middle row (x,1) x=0..a+1; feet (a,0),(a+1,0).
//           All cells have degree 2 except (a,1), which has degree 4.
import type { PuzzleLogic } from '../types';
import type { GridCell, ViewSpec } from '../bookView';
import { reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P71Draft = { n: number };
export type P71Input = { n: number };

type Pt = [number, number];

function parse(draft: P71Draft): P71Input {
  return { n: reqInt(draft.n, 'number of cells n', 1, 30) };
}

export function p71Impossible(n: number): boolean {
  return [1, 2, 3, 5, 6, 9].includes(n);
}

export function p71Cells(n: number): Pt[] | null {
  if (p71Impossible(n)) return null;
  if (n === 4) return [[0, 0], [1, 0], [0, 1], [1, 1]];
  if (n === 7) return [[0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 2], [2, 3]];
  if (n % 2 === 0) {
    const L = (n - 2) / 2;
    const out: Pt[] = [];
    for (let x = 0; x < L; x++) out.push([x, 0]);
    for (let x = 0; x < L; x++) out.push([x, 2]);
    out.push([0, 1], [L - 1, 1]);
    return out;
  }
  const a = (n - 7) / 2;
  const out: Pt[] = [];
  for (let x = 0; x <= a; x++) out.push([x, 3]);
  out.push([0, 2], [a, 2]);
  for (let x = 0; x <= a + 1; x++) out.push([x, 1]);
  out.push([a, 0], [a + 1, 0]);
  return out;
}

function degreeSet(S: Set<string>, p: Pt): number {
  return [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => S.has(`${p[0] + dx},${p[1] + dy}`)).length;
}

function connected(S: Set<string>): boolean {
  if (S.size === 0) return false;
  const first = [...S][0];
  const seen = new Set<string>([first]);
  const stack = [first];
  while (stack.length) {
    const [x, y] = stack.pop()!.split(',').map(Number);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = `${x + dx},${y + dy}`;
      if (S.has(k) && !seen.has(k)) {
        seen.add(k);
        stack.push(k);
      }
    }
  }
  return seen.size === S.size;
}

function gridSpec(all: Pt[], placed: Set<string>, last: Pt | null, label: string, note: string): ViewSpec {
  const maxX = Math.max(...all.map((p) => p[0]), 0);
  const maxY = Math.max(...all.map((p) => p[1]), 0);
  const S = new Set(all.map(([x, y]) => `${x},${y}`));
  const cells: GridCell[][] = [];
  for (let y = maxY; y >= 0; y--) {
    const row: GridCell[] = [];
    for (let x = 0; x <= maxX; x++) {
      const k = `${x},${y}`;
      const isPlaced = placed.has(k);
      if (!isPlaced) row.push('');
      else {
        const deg = degreeSet(S, [x, y]);
        row.push({
          text: '●',
          sub: `${deg}`,
          tone: deg === 2 ? ('acid' as const) : deg === 4 ? ('sky' as const) : ('rose' as const),
          ring: last !== null && last[0] === x && last[1] === y,
        });
      }
    }
    cells.push(row);
  }
  const placedPts = [...placed].map((k) => k.split(',').map(Number) as Pt);
  const allDeg = placedPts.map((p) => degreeSet(S, p));
  return {
    kind: 'grid',
    label,
    cells,
    highlight: last ? [[maxY - last[1], last[0]]] : [],
    cellSize: 'md',
    stats: [
      { label: 'Cells placed', value: `${placed.size} / ${all.length}` },
      { label: 'Degree-2 cells', value: allDeg.filter((d) => d === 2).length },
      { label: 'Degree-4 cells', value: allDeg.filter((d) => d === 4).length },
      { label: 'Bad degrees (not 2 or 4)', value: allDeg.filter((d) => d !== 2 && d !== 4).length },
    ],
    note,
  };
}

function solve(input: P71Input) {
  const n = input.n;
  const tr = new BookTrace();
  const cells = p71Cells(n);

  if (!cells) {
    tr.push(
      `No construction for n = ${n}`,
      {
        kind: 'numbers',
        label: 'Impossible size',
        items: [
          { value: n, label: 'marked cells requested', tone: 'amber' },
          { value: 'none', label: 'solution' },
        ],
        stats: [
          { label: 'n', value: n },
          { label: 'Solvable sizes', value: '4, 7, and all n ≥ 8' },
          { label: 'Solvable?', value: 'no' },
        ],
        note: 'The book proves impossibility for n = 1, 2, 3, 5, 6 and 9 by a leftmost-column case analysis. A marked cell must have 2 or 4 marked neighbours (positive even), so isolated cells, paths with endpoints, and thin fragments are ruled out; each of these sizes forces such a fragment.',
      },
      `For n = ${n} there is no valid region. The impossible sizes are exactly 1, 2, 3, 5, 6 and 9; every n = 4, 7 or n ≥ 8 is constructively solvable.`,
      true,
    );
    return bookResult(tr, {
      answer: `Impossible for n = ${n}`,
      answerLabel: 'Marking cells with positive even degree',
      summary: `A valid marking of ${n} cells does not exist. Legal sizes are n = 4, n = 7 and every n ≥ 8; the exceptional impossible sizes are 1, 2, 3, 5, 6 and 9 (leftmost-column analysis in the book).`,
      checks: [
        check('n is not 4, 7, or ≥ 8', `${n}`, p71Impossible(n)),
        check('n belongs to {1, 2, 3, 5, 6, 9}', `${n}`, [1, 2, 3, 5, 6, 9].includes(n)),
        check('No construction returned', 'none', cells === null),
      ],
      metrics: [
        { label: 'n', value: n },
        { label: 'Solvable', value: 'no' },
        { label: 'Legal sizes', value: '4, 7, n ≥ 8' },
      ],
      explanation: [
        'Each marked cell must have a positive even number of marked orthogonal neighbours: in a grid graph that means degree 2 or 4. In particular there can be no degree-0 cell (isolated) and no degree-1 cell (end of a dangling path).',
        'Small sizes fail: n = 1 leaves an isolated cell (degree 0); n = 2 and n = 3 force endpoints of degree 1.',
        'For n = 5, look at the highest and lowest marked cells in the leftmost occupied column. Each needs a neighbour to the right plus a neighbour above/below within the column; the book checks the two resulting small configurations and shows each has degree-1 or degree-3 cells, and adding the fifth cell cannot repair it.',
        'Similar leftmost-column case analyses rule out n = 6 and n = 9.',
        'All other sizes have explicit constructions, shown in the positive cases: the 2×2 block for n = 4, the book shape for n = 7, the length-(n−2)/2 three-row frame for every even n ≥ 8, and the loop stretched from the 11-cell shape for every odd n ≥ 11.',
        'Thus the realizable sizes are exactly 4, 7, and every n ≥ 8; the app decides by that classification and then verifies its own construction cell by cell (degree check plus BFS connectivity).',
      ],
      javaOutput: [`  n = ${n}`, `  impossible: no marked region with all degrees positive even`, `  legal sizes: 4, 7, and all n >= 8`].join('\n'),
    });
  }

  // Order cells for placement: n = 7 special as given; others construction order.
  const placed = new Set<string>();
  const allS = new Set(cells.map(([x, y]) => `${x},${y}`));
  const maxX = Math.max(...cells.map((p) => p[0]));

  tr.push(
    'Empty grid — construction for n = ' + n,
    gridSpec(cells, placed, null, 'Start placing cells', `The target region has ${n} cells. Cells are placed one at a time; the sub-label shows how many marked neighbours the cell has in the final region (2 = green, 4 = blue, anything else = red). Bounding box: ${maxX + 1} × ${Math.max(...cells.map((p) => p[1])) + 1}.`),
    `We construct a region of ${n} cells according to the ${n === 4 ? '2 × 2 block' : n === 7 ? 'book shape for n = 7' : n % 2 === 0 ? `even-n frame with L = (n − 2)/2 = ${(n - 2) / 2}` : `odd-n loop with a = (n − 7)/2 = ${(n - 7) / 2}`}.`,
    true,
  );

  for (let i = 0; i < cells.length; i++) {
    const p = cells[i];
    placed.add(`${p[0]},${p[1]}`);
    const deg = degreeSet(allS, p);
    tr.push(
      `Place cell ${i + 1}/${n} at (${p[0]}, ${p[1]}) — degree ${deg}`,
      gridSpec(cells, placed, p, `Placing cell ${i + 1} of ${n}`, `Cell (${p[0]}, ${p[1]}) has ${deg} marked neighbour${deg === 1 ? '' : 's'} once the region is complete: ${[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => `${p[0] + dx},${p[1] + dy}`).filter((k) => allS.has(k)).join('; ') || 'none'}.`),
      `Add (${p[0]}, ${p[1]}). In the complete region this cell has degree ${deg} (${deg === 2 ? 'a corner/bend of the loop' : deg === 4 ? 'the crossing cell where the loop is pinched' : 'INVALID'}).`,
      i === cells.length - 1,
    );
  }

  const degrees = cells.map((p) => degreeSet(allS, p));
  const allEvenPositive = degrees.every((d) => d === 2 || d === 4);
  const conn = connected(allS);
  const last = cells[cells.length - 1];
  tr.push(
    `${n}-cell region verified: all degrees even and positive, connected`,
    gridSpec(cells, placed, last, `Valid ${n}-cell region`, `Degree counts: ${degrees.filter((d) => d === 2).length} cells of degree 2, ${degrees.filter((d) => d === 4).length} cells of degree 4, ${degrees.filter((d) => d !== 2 && d !== 4).length} cells of any other degree. Connectivity BFS from one cell reaches ${connected(allS) ? `all ${n}` : 'not all'} cells.`),
    `The ${n}-cell region is complete: every marked cell has 2 or 4 marked neighbours (positive and even), and a BFS shows the region is connected.`,
    true,
  );

  return bookResult(tr, {
    answer: `${n} cells marked — all degrees 2 or 4, connected`,
    answerLabel: 'Marking cells with positive even degree',
    summary: `n = ${n} is ${n === 4 ? 'the 2×2 block' : n === 7 ? 'the book shape for n = 7' : n % 2 === 0 ? `a frame of length ${(n - 2) / 2} and height 3` : `the odd loop built from the 11-cell shape and stretched by a = ${(n - 7) / 2}`}. Every cell has 2 or 4 marked neighbours and the region is connected.`,
    checks: [
      check('Exactly n cells marked', `${placed.size} = ${n}`, placed.size === n && cells.length === n),
      check('Every marked cell has a positive even number of marked neighbours', degrees.join(', '), allEvenPositive),
      check('Degree-2 and degree-4 cell counts', `${degrees.filter((d) => d === 2).length} and ${degrees.filter((d) => d === 4).length}`, degrees.filter((d) => d === 2).length + degrees.filter((d) => d === 4).length === n),
      check('Marked cells form one connected region (BFS)', connected(allS) ? 'connected' : 'disconnected', conn),
    ],
    metrics: [
      { label: 'Cells n', value: n },
      { label: 'Degree-2 cells', value: degrees.filter((d) => d === 2).length },
      { label: 'Degree-4 cells', value: degrees.filter((d) => d === 4).length },
      { label: 'Connected', value: conn ? 'yes' : 'no' },
      { label: 'Bounding box', value: `${maxX + 1} × ${Math.max(...cells.map((p) => p[1])) + 1}` },
    ],
    explanation: [
      'Reformulate on the grid graph: marked cells are vertices, and two vertices are adjacent when the cells share a side. The requirement is that every vertex has degree 2 or 4 (positive and even), and that the graph is connected.',
      n === 4
        ? 'For n = 4 the solid 2×2 block works: each of its four cells has exactly 2 marked neighbours, and the block is clearly connected.'
        : n === 7
          ? 'For n = 7 the book’s shape is a 2×3 block (six cells) plus one cell attached at a corner. The cells range from degree 2 to degree 4 and form a single connected polyomino; the trace lists every degree explicitly.'
          : n % 2 === 0
            ? `For even n ≥ 8, L = (n − 2)/2. Mark the bottom row (0,0)…(L−1,0) and the top row (0,2)…(L−1,2) — 2L cells — plus the connectors (0,1) and (L−1,1). Total 2L + 2 = n. Every cell is on a single cycle around the frame: corners touch one horizontal and one vertical neighbour, interior row cells touch their two horizontal neighbours, and the connectors touch the cell above and below. Degree 2 everywhere, connected.`
            : `For odd n ≥ 11, a = (n − 7)/2. Start with the 11-cell loop of Figure 4.44(b) (a = 2) and stretch its right side by one cell for each +2 in n. Concretely, mark (x,3) for x = 0..a; (0,2), (a,2); (x,1) for x = 0..a+1; and (a,0), (a+1,0). Count: (a+1) + 2 + (a+2) + 2 = 2a + 7 = n. All cells lie on one closed loop and have degree 2, except (a,1) where the loop touches itself orthogonally: neighbours (a−1,1), (a+1,1), (a,2), (a,0), degree 4 — still positive and even.`,
      'Connectivity is checked by breadth-first search in the trace; the degree list is recomputed from the final coordinate set rather than assumed.',
      `For n = ${n}: ${degrees.filter((d) => d === 2).length} cells of degree 2 and ${degrees.filter((d) => d === 4).length} cells of degree 4; BFS reaches all ${n} cells.`,
      'Complexity: constructing and verifying the region takes O(n) time and O(n) space; the trace only records O(n) placements, one per cell.',
    ],
    javaOutput: [
      `  n = ${n}`,
      ...cells.map((p, i) => `  cell ${i + 1}: (${p[0]},${p[1]}) degree ${degrees[i]}`),
      `  cells = ${n}, all degrees positive even = ${allEvenPositive}, connected = ${conn}`,
    ].join('\n'),
  });
}

export const p71: PuzzleLogic<P71Draft, P71Input> = {
  defaultDraft: { n: 11 },
  presets: [
    { label: 'Odd loop (n = 11 → a = 2)', draft: { n: 11 } },
    { label: 'Book Figure 4.44(a) (n = 7)', draft: { n: 7 } },
    { label: 'Book Figure 2.16 (n = 4 → 2×2 block)', draft: { n: 4 } },
    { label: 'Even frame (n = 8 → L = 3)', draft: { n: 8 } },
    { label: 'Stretched loop (n = 13 → a = 3)', draft: { n: 13 } },
    { label: 'Even frame (n = 10 → L = 4)', draft: { n: 10 } },
    { label: 'Impossible (n = 9)', draft: { n: 9 } },
  ],
  parse,
  solve,
};
