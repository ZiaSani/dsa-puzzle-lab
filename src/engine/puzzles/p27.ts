// Puzzle 27 — The Icosian Game
// Java: Assignment3Puzzles.solveHamiltonianCircuit() + findHamiltonCycle(...)
// Original: 20-vertex dodecahedral graph (each vertex has 3 neighbours), DFS with
//   solutionPath[0] = 0, alreadyVisited[0] = true, findHamiltonCycle(..., level = 1):
//     if (level == 20) return solutionPath[19] is adjacent to solutionPath[0];
//     for each nxt in graphConnections[solutionPath[level-1]] in order:
//       if (!visited[nxt]) { visited[nxt] = true; solutionPath[level] = nxt;
//                            if (find(level+1)) return true; visited[nxt] = false; }
//     return false;
// Translation notes:
//  - Graph, vertex order and DFS neighbour order are identical, so the first circuit
//    found is the same as Java's and the recursive call count matches the instrumented
//    Java run (31 calls).
//  - SOURCE LIMITATION: the Java print says "YES (30 solutions)" as a literal whenever
//    any circuit is found — it does NOT count circuits (the search stops at the first).
//    The literal line is reproduced verbatim; this app reports the true call count and
//    makes clear that 30 is a hardcoded label, not a computed number.
import { TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P27Draft = Record<string, never>;
export type P27Input = Record<string, never>;

export const P27_ADJ: number[][] = [
  [1, 4, 5],
  [0, 2, 7],
  [1, 3, 9],
  [2, 4, 11],
  [0, 3, 13],
  [0, 6, 14],
  [5, 7, 15],
  [1, 6, 8],
  [7, 9, 16],
  [2, 8, 10],
  [9, 11, 17],
  [3, 10, 12],
  [11, 13, 18],
  [4, 12, 14],
  [5, 13, 19],
  [6, 16, 19],
  [8, 15, 17],
  [10, 16, 18],
  [12, 17, 19],
  [14, 15, 18],
];

export type P27State = {
  phase: 'init' | 'place' | 'close' | 'backtrack' | 'dead-end' | 'found' | 'done';
  path: number[]; // placed vertices, in order (length = current level)
  visited: boolean[];
  level: number;
  calls: number;
  current: number; // vertex whose neighbours are being explored (or last placed)
  next?: number; // neighbour just placed / explored
  closed?: boolean;
  found: boolean;
  message: string;
};

function solve(): SolveOutput {
  const N = 20;
  const graph = P27_ADJ;
  const solutionPath: number[] = new Array<number>(N).fill(-1);
  const alreadyVisited: boolean[] = new Array<boolean>(N).fill(false);
  solutionPath[0] = 0;
  alreadyVisited[0] = true;
  const tr = new TraceCollector();
  let calls = 0;
  let found = false;

  const snap = (phase: P27State['phase'], level: number, message: string, extra?: Partial<P27State>): P27State => ({
    phase,
    path: solutionPath.slice(0, Math.min(level, N)),
    visited: [...alreadyVisited],
    level,
    calls,
    current: solutionPath[Math.max(0, Math.min(level, N) - 1)],
    found,
    message,
    ...extra,
  });

  const findHamiltonCycle = (level: number): boolean => {
    calls++;
    if (level === N) {
      const last = solutionPath[N - 1];
      const closed = graph[last].includes(solutionPath[0]);
      tr.push(
        `Level 20 reached (path … → ${solutionPath[17]} → ${solutionPath[18]} → ${last}). Check closing edge ${last}–${solutionPath[0]}: ${closed ? 'adjacent ✓' : 'not adjacent ✗'}`,
        snap('close', level, `All 20 vertices placed. The circuit closes only if ${last} is adjacent to the start vertex ${solutionPath[0]}.`, { closed, current: last }),
        { detail: closed ? `Adjacency list of ${last} is [${graph[last].join(', ')}], which contains ${solutionPath[0]} → Hamiltonian circuit found; unwind the recursion with true.` : `Adjacency list of ${last} is [${graph[last].join(', ')}], which does not contain ${solutionPath[0]} → the circuit does not close; backtrack.`, important: closed },
      );
      return closed;
    }
    const prev = solutionPath[level - 1];
    let anyTried = false;
    for (const nxt of graph[prev]) {
      if (alreadyVisited[nxt]) continue;
      anyTried = true;
      alreadyVisited[nxt] = true;
      solutionPath[level] = nxt;
      tr.push(
        `Place vertex ${nxt} at position ${level + 1} (from ${prev}, neighbours [${graph[prev].join(', ')}])`,
        snap('place', level + 1, `Vertex ${nxt} is unvisited, so it is appended after ${prev}. ${level + 1} of 20 vertices placed.`, { current: prev, next: nxt }),
        {
          detail: `DFS follows adjacency order. From ${prev} the list is [${graph[prev].join(', ')}]; ${nxt} is the next unvisited neighbour. Recurse to level ${level + 1}${level + 1 === N ? ' (all vertices placed — closing check next)' : ''}.`,
        },
      );
      if (findHamiltonCycle(level + 1)) return true;
      alreadyVisited[nxt] = false;
      solutionPath[level] = -1;
      tr.push(
        `Backtrack: unvisit ${nxt} at position ${level + 1}`,
        snap('backtrack', level, `Every continuation from ${nxt} failed to close a circuit, so remove it and try the next neighbour of ${prev}.`, { current: prev, next: nxt }),
        { detail: `Undo ${nxt}: visited[${nxt}] = false so other branches may use it later.` },
      );
    }
    tr.push(
      anyTried ? `Dead end after ${prev}: all unvisited neighbours failed` : `Dead end at ${prev}: no unvisited neighbours`,
      snap('dead-end', level, `No neighbour of ${prev} leads to a Hamiltonian circuit from this prefix; return false to level ${level - 1}.`, { current: prev }),
      { detail: `The search backtracks to the previous vertex and tries its next candidate.` },
    );
    return false;
  };

  tr.push(
    'Start at vertex 0',
    snap('init', 1, 'The dodecahedron graph has 20 vertices, each of degree 3 (30 edges). Fix solutionPath[0] = 0 and search depth-first for a cycle visiting every vertex once.', { current: 0 }),
    { detail: 'Every vertex of the dodecahedral graph has degree 3, so at each level there are at most 2 unvisited candidates after the first step. Vertex 0 is marked visited.' },
  );

  found = findHamiltonCycle(1);

  tr.push(
    found ? `Hamiltonian circuit found: 0 → … → ${solutionPath[N - 1]} → 0 (${calls} recursive calls)` : `No Hamiltonian circuit (${calls} recursive calls)`,
    {
      ...snap('found', N, found ? `The DFS returned true after ${calls} calls (calls to findHamiltonCycle including the level-20 closing check). The circuit is read straight from solutionPath.` : `The DFS exhausted every branch after ${calls} calls.`, { found, closed: true }),
      found: true,
      phase: 'found',
    },
    { detail: `Because DFS returns as soon as the first circuit is found, the call count is tiny compared with the search space. This count is the exact number of findHamiltonCycle invocations.`, important: true },
  );

  tr.push(
    'Done — solution path read from the array',
    { ...snap('done', N, 'The search finished; solutionPath[0..19] holds the circuit in order and the first vertex is appended again for printing.', { current: 0 }), found: true },
    { detail: `Circuit: ${solutionPath.join('->')}->${solutionPath[0]}.`, important: true },
  );

  const javaOutput = found
    ? ['  Hamilton circuit exists? YES (30 solutions)', `  Sample circuit: ${solutionPath.join('->')}->${solutionPath[0]}`].join('\n')
    : '  Hamilton circuit exists? NO';

  const frames = tr.finish();
  const circuit = [...solutionPath];
  const validCircuit =
    found &&
    circuit.length === N &&
    new Set(circuit).size === N &&
    circuit.every((v, i) => graph[v].includes(circuit[(i + 1) % N]));

  return {
    ...frames,
    answer: found ? `Circuit: ${circuit.join(' → ')} → 0` : 'No circuit',
    answerLabel: 'Hamiltonian circuit (first found by DFS)',
    summary: `Depth-first backtracking on the 20-vertex dodecahedral graph finds a Hamiltonian circuit in ${calls} recursive calls: ${circuit.join(' → ')} → 0.`,
    checks: [
      { label: 'Path visits all 20 vertices exactly once', value: `${new Set(circuit).size} / 20`, ok: circuit.length === N && new Set(circuit).size === N },
      { label: 'Every consecutive pair is an edge (incl. last → 0)', value: validCircuit ? 'all 20 edges exist' : 'invalid', ok: validCircuit },
      { label: 'Recursive calls (instrumented Java: 31)', value: `${calls}`, ok: calls === 31 },
      { label: 'Source note: "30 solutions" is a hardcoded label', value: 'not counted by Java', ok: true },
    ],
    metrics: [
      { label: 'Vertices', value: 20 },
      { label: 'Edges', value: 30 },
      { label: 'Recursive calls', value: calls },
      { label: 'Solution path', value: circuit.join(' → ') },
    ],
    explanation: [
      'The Icosian game asks for a Hamiltonian circuit: a closed route through the dodecahedral graph that visits all 20 vertices exactly once and returns to the start. (The graph is the 1-skeleton of the dodecahedron: 3-regular, 20 vertices, 30 edges.)',
      'Backtracking: fix vertex 0 as the start. At each level, look at the current last vertex and try its neighbours in the stored order. If a neighbour is unvisited, mark it, append it to solutionPath, and recurse. If the recursion returns true, propagate true immediately.',
      'If a neighbour leads to a dead end, unmark it (alreadyVisited[nxt] = false) and try the next neighbour. When every neighbour fails, return false to the caller.',
      'Base case: at level 20 all vertices are placed. Check whether the last vertex is adjacent to vertex 0. If yes, the path closes into a circuit and the search succeeds; if not, backtrack.',
      `For the stored adjacency lists the first circuit found is ${circuit.join('->')}->0. DFS follows neighbours in array order, so this is the same circuit the Java program prints.`,
      `Call count: ${calls} invocations of findHamiltonCycle (counting the level-20 checks); this equals the instrumented Java run. Pruning is only "already visited" — no heuristic — yet the first circuit is found quickly because the dodecahedron is small.`,
      'Source note: the Java line prints "YES (30 solutions)" as a fixed string whenever a circuit is found. The method stops at the first circuit and never counts all circuits, so "30" is a hardcoded label, not a computed count. The literal output is kept verbatim here.',
    ],
    javaOutput,
  };
}

export const p27: PuzzleLogic<P27Draft, P27Input> = {
  defaultDraft: {},
  parse: () => ({}),
  solve,
};
