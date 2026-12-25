// Book puzzle 72 — Marking Cells II
// Mark n cells so that every marked cell has an ODD number of marked
// orthogonal neighbours and the marked cells form a connected region.
//   Solvable iff n is even.
//   Odd n: impossible by the handshaking lemma — summing the n odd degrees
//   counts every adjacency twice, so the sum must be even, but a sum of an odd
//   number of odd numbers is odd.
//   Even n: start with cells (0,0), (1,0). For s = 1, 2, …, (n−2)/2 add the
//   horizontal neighbour (s+1, 0) and the vertical neighbour (s, +1) if s is
//   odd, (s, −1) if s is even. Each step adds 2 cells, so after (n−2)/2 steps
//   there are exactly n cells and every cell has odd degree. (Book Figure 4.46:
//   attach one horizontal and one alternating vertical cell to the rightmost
//   cell.)
import type { PuzzleLogic } from '../types';
import type { GridCell, ViewSpec } from '../bookView';
import { reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P72Draft = { n: number };
export type P72Input = { n: number };

type Pt = [number, number];

function parse(draft: P72Draft): P72Input {
  return { n: reqInt(draft.n, 'number of cells n', 1, 24) };
}

function deg(S: Set<string>, x: number, y: number): number {
  return [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => S.has(`${x + dx},${y + dy}`)).length;
}

function connected(S: Set<string>): boolean {
  if (S.size === 0) return false;
  const first = [...S][0];
  const seen = new Set([first]);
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

function buildCells(n: number): Pt[] {
  const cells: Pt[] = [[0, 0], [1, 0]];
  const steps = (n - 2) / 2;
  for (let s = 1; s <= steps; s++) {
    cells.push([s + 1, 0]);
    cells.push([s, s % 2 === 1 ? 1 : -1]);
  }
  return cells;
}

function gridView(all: Pt[], placed: Set<string>, last: Pt | null, label: string, note: string): ViewSpec {
  const minY = Math.min(...all.map((p) => p[1]), 0);
  const maxY = Math.max(...all.map((p) => p[1]), 0);
  const maxX = Math.max(...all.map((p) => p[0]), 0);
  const S = new Set(all.map(([x, y]) => `${x},${y}`));
  const cells: GridCell[][] = [];
  for (let y = maxY; y >= minY; y--) {
    const row: GridCell[] = [];
    for (let x = 0; x <= maxX; x++) {
      const k = `${x},${y}`;
      if (!placed.has(k)) row.push('');
      else {
        const d = deg(S, x, y);
        row.push({ text: '●', sub: `${d}`, tone: d % 2 === 1 ? ('acid' as const) : ('rose' as const), ring: last !== null && last[0] === x && last[1] === y });
      }
    }
    cells.push(row);
  }
  const placedPts = [...placed].map((k) => k.split(',').map(Number) as Pt);
  const ds = placedPts.map(([x, y]) => deg(S, x, y));
  return {
    kind: 'grid',
    label,
    cells,
    highlight: last ? [[maxY - last[1], last[0]]] : [],
    cellSize: 'md',
    stats: [
      { label: 'Cells placed', value: `${placed.size} / ${all.length}` },
      { label: 'Odd-degree cells', value: ds.filter((d) => d % 2 === 1).length },
      { label: 'Even-degree cells', value: ds.filter((d) => d % 2 === 0).length },
      { label: 'Row', value: last ? String(last[1]) : '—' },
    ],
    note,
  };
}

function solve(input: P72Input) {
  const n = input.n;
  const tr = new BookTrace();

  if (n % 2 === 1) {
    // Handshaking lemma computed on a concrete grid graph (3×3 sample, all adjacencies).
    const side = 3;
    const sampleEdges: [number, number][] = [];
    for (let x = 0; x < side; x++) {
      for (let y = 0; y < side; y++) {
        if (x + 1 < side) sampleEdges.push([x * side + y, (x + 1) * side + y]);
        if (y + 1 < side) sampleEdges.push([x * side + y, x * side + y + 1]);
      }
    }
    const sampleDeg = Array(side * side).fill(0) as number[];
    for (const [a, b] of sampleEdges) { sampleDeg[a]++; sampleDeg[b]++; }
    const sampleDegSum = sampleDeg.reduce((acc, d) => acc + d, 0);
    const handshakeOk = sampleDegSum === 2 * sampleEdges.length && sampleDegSum % 2 === 0;
    const requiredDegSumParity = n % 2; // sum of n odd numbers
    const actualDegSumParity = sampleDegSum % 2; // 2·E
    tr.push(
      `n = ${n} is odd — handshaking contradiction`,
      {
        kind: 'numbers',
        label: 'Impossible: odd n',
        items: [
          { value: n, label: 'marked cells (odd count)', tone: 'amber' },
          { value: n, label: 'sum of n odd degrees (odd)', tone: 'amber' },
          { value: '2 × edges', label: 'must be even', tone: 'sky' },
        ],
        stats: [
          { label: 'n', value: n },
          { label: 'Parity of n', value: 'odd' },
          { label: 'Solvable?', value: 'no' },
        ],
        note: `Each of the n = ${n} marked cells would have an odd number of marked neighbours. Adding those ${n} odd numbers gives an odd total. But every shared edge between two marked cells is counted exactly twice in this sum (once at each end), so the sum must equal 2·(number of edges), an even number. Odd = even is impossible.`,
      },
      `No region of ${n} cells exists: summing the odd degrees of all marked cells counts each adjacency twice, so the sum must be even, while a sum of ${n} odd numbers is odd.`,
      true,
    );
    return bookResult(tr, {
      answer: `Impossible for odd n = ${n}`,
      answerLabel: 'Marking cells with odd degree',
      summary: `n = ${n} is odd. If every marked cell had odd degree, the sum of the n degrees would be odd; by the handshaking lemma that sum equals twice the number of adjacencies and is even. Contradiction. Solutions exist exactly for even n.`,
      checks: [
        check('n is odd', `${n}`, n % 2 === 1),
        check('Sum of n odd degrees is odd', `${n} odd terms → odd`, n % 2 === 1),
        check('Every adjacency is counted twice → degree sum is even', `3×3 sample: Σdeg = ${sampleDegSum} = 2 × ${sampleEdges.length}, parity ${actualDegSumParity}`, handshakeOk),
        check('Odd ≠ even → no solution', `required parity ${requiredDegSumParity} ≠ actual parity ${actualDegSumParity}`, requiredDegSumParity !== actualDegSumParity),
      ],
      metrics: [
        { label: 'n', value: n },
        { label: 'Parity of n', value: 'odd' },
        { label: 'Degree sum parity', value: 'odd (required) vs even (actual)' },
        { label: 'Solvable', value: 'no' },
      ],
      explanation: [
        'Handshaking lemma: in any graph, the sum of all vertex degrees equals twice the number of edges. Every edge has two ends, so each edge contributes 2 to the total.',
        'If all n marked cells had an odd number of marked neighbours, the degree sum would be a sum of n odd integers. When n is odd, that sum is odd.',
        'But the degree sum is also 2E, which is even. An odd number cannot equal an even number, so such a marking cannot exist for odd n.',
        'The bound uses only the parity of the degrees, not the grid or connectivity, so it rules out every odd n at once.',
        'For even n the obstruction disappears, and the trace builds an explicit connected example for every even n by adding two cells at a time, so the parity condition is the only restriction.',
      ],
      javaOutput: [`  n = ${n} (odd)`, `  sum of odd degrees would be odd`, `  handshaking lemma requires the sum to be even`, `  impossible`].join('\n'),
    });
  }

  const cells = buildCells(n);
  const S = new Set(cells.map(([x, y]) => `${x},${y}`));
  const placed = new Set<string>();
  const steps = (n - 2) / 2;

  tr.push(
    'Empty grid — incremental construction',
    {
      ...gridView(cells, placed, null, 'Start: no cells marked', `Start with the two adjacent cells (0,0) and (1,0), then repeat the book's extension ${steps} time${steps === 1 ? '' : 's'}: attach a horizontal cell to the right of the rightmost cell and a vertical cell above it (odd steps) or below it (even steps).`),
    },
    `For even n = ${n}, start with 2 cells and add 2 cells per step, (n − 2)/2 = ${steps} step${steps === 1 ? '' : 's'}.`,
    true,
  );

  let count = 0;
  for (const p of cells) {
    placed.add(`${p[0]},${p[1]}`);
    count++;
    if (count <= 2) {
      tr.push(
        `Place starting cell ${count}: (${p[0]}, ${p[1]})`,
        gridView(cells, placed, p, 'Start: adjacent pair', 'The two starting cells (0,0) and (1,0) are adjacent, so each has one marked neighbour (odd).'),
        `Start with (${p[0]}, ${p[1]}).`,
        count === cells.length,
      );
    } else if (count % 2 === 1) {
      const s = (count - 1) / 2;
      tr.push(
        `Step ${s}: attach horizontal cell (${p[0]}, ${p[1]}) to the right of (${p[0] - 1}, ${p[1]})`,
        gridView(cells, placed, p, `Step ${s} of ${steps}: horizontal extension`, `The old rightmost cell (${p[0] - 1}, 0) gains the new horizontal neighbour (${p[0]}, 0), so its degree changes by +1 (from even to odd). The new cell itself will get its vertical neighbour on the next frame.`),
        `Horizontal half of step ${s}: add (${p[0]}, 0).`,
      );
    } else {
      const s = (count - 2) / 2;
      const y = p[1];
      tr.push(
        `Step ${s}: attach vertical cell (${p[0]}, ${p[1]}) ${y > 0 ? 'above' : 'below'} (${p[0]}, 0)`,
        gridView(cells, placed, p, `Step ${s} of ${steps}: vertical extension`, `Add (${p[0]}, ${y}) adjacent to (${p[0]}, 0). The horizontal cell from the previous frame and this vertical cell each have exactly one neighbour (or three for the previous rightmost cell once both are present), so every cell keeps an odd number of marked neighbours. Alternating above/below prevents the vertical cells from touching each other or creating extra adjacencies.`),
        `Vertical half of step ${s}: add (${p[0]}, ${y}). Cells: ${placed.size}.`,
        count === cells.length,
      );
    }
  }

  const degrees = cells.map(([x, y]) => deg(S, x, y));
  const allOdd = degrees.every((d) => d % 2 === 1);
  const conn = connected(S);
  tr.push(
    `All ${n} cells marked: every degree odd, region connected`,
    gridView(cells, placed, cells[cells.length - 1], `Valid ${n}-cell region with odd degrees`, `Degrees: ${degrees.join(', ')}. Every value is odd (1 or 3); a BFS from (0,0) reaches all ${n} cells.`),
    `Complete region: ${n} cells, degrees ${degrees.join(', ')} — all odd — and connected.`,
    true,
  );

  return bookResult(tr, {
    answer: `${n} cells marked — all degrees odd, connected`,
    answerLabel: 'Marking cells with odd degree',
    summary: `n = ${n} is even. Start with (0,0), (1,0). For s = 1..${steps}, add (s+1, 0) and (s, +1) if s is odd or (s, −1) if s is even. Every step adds 2 cells; the resulting ${n}-cell region is connected and every cell has odd degree (${degrees.filter((d) => d === 1).length} leaves of degree 1 and ${degrees.filter((d) => d === 3).length} cells of degree 3).`,
    checks: [
      check('n is even', `${n}`, n % 2 === 0),
      check('Exactly n cells marked', `${placed.size} = ${n}`, placed.size === n && cells.length === n),
      check('Every marked cell has an odd number of marked neighbours', degrees.join(', '), allOdd),
      check('Degree sum is even (handshaking)', `${degrees.reduce((a, b) => a + b, 0)} = 2 × ${degrees.reduce((a, b) => a + b, 0) / 2} edges`, degrees.reduce((a, b) => a + b, 0) % 2 === 0),
      check('Marked cells form one connected region (BFS)', conn ? 'connected' : 'disconnected', conn),
    ],
    metrics: [
      { label: 'Cells n', value: n },
      { label: 'Steps (2 cells each)', value: steps },
      { label: 'Degree-1 cells', value: degrees.filter((d) => d === 1).length },
      { label: 'Degree-3 cells', value: degrees.filter((d) => d === 3).length },
      { label: 'Connected', value: conn ? 'yes' : 'no' },
    ],
    explanation: [
      'Handshaking impossibility for odd n: the sum of all marked-cell degrees equals twice the number of adjacencies (each shared edge is counted at both ends), hence is even. If n were odd and every degree odd, the sum of n odd numbers would be odd — contradiction. So only even n can work.',
      'Base n = 2: the two adjacent cells (0,0), (1,0). Each has exactly one marked neighbour, so both degrees are 1 (odd), and the two cells are connected.',
      'Extension step: look at the current rightmost cell (s, 0). Add its horizontal neighbour (s+1, 0), and add one vertical neighbour of (s, 0): above if s is odd, below if s is even. This adds two cells.',
      'Why all degrees stay odd: (s, 0) previously had an odd number of neighbours (1 or 3); after adding the horizontal and vertical cells on two opposite sides? Let us count directly. At step s, (s, 0) has left neighbour (s−1, 0), the new right neighbour (s+1, 0), and exactly one vertical neighbour (s, ±1) — either (s,1) or (s,−1), never both, because the vertical side alternates. So its degree is 3. The new horizontal cell (s+1, 0) has just one neighbour, (s, 0), until the next step turns it into the rightmost cell with degree 3. The new vertical cell (s, ±1) has only neighbour (s, 0), degree 1; alternation ensures it never touches the vertical cell from step s−1 or s+1 (those sit at x = s−1 and x+1, diagonal or further, and/or opposite side).',
      'Connectivity: every new cell is attached directly to the existing rightmost cell, so the region stays connected at every step.',
      'Cell count: 2 + 2·(n−2)/2 = n. Since every step adds exactly two cells, this construction covers every even n.',
      `For n = ${n}: ${steps} extension step${steps === 1 ? '' : 's'}; final degrees ${degrees.join(', ')} — all odd; region connected.`,
      'Complexity: O(n) construction and O(n) verification; the grid is stored sparsely by coordinates.',
    ],
    javaOutput: [
      `  n = ${n}`,
      ...cells.map((p, i) => `  cell ${i + 1}: (${p[0]},${p[1]}) degree ${degrees[i]}`),
      `  cells = ${n}, all degrees odd = ${allOdd}, connected = ${conn}`,
    ].join('\n'),
  });
}

export const p72: PuzzleLogic<P72Draft, P72Input> = {
  defaultDraft: { n: 10 },
  presets: [
    { label: 'Default even n = 10', draft: { n: 10 } },
    { label: 'Book Figure 4.46(a) (n = 2)', draft: { n: 2 } },
    { label: 'Book Figure 4.46(b) (n = 4)', draft: { n: 4 } },
    { label: 'Book Figure 4.46(c) (n = 6)', draft: { n: 6 } },
    { label: 'Larger even (n = 16)', draft: { n: 16 } },
    { label: 'Impossible odd (n = 9)', draft: { n: 9 } },
    { label: 'Impossible odd (n = 1)', draft: { n: 1 } },
  ],
  parse,
  solve,
};
