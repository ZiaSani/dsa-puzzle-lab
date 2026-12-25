// Puzzle 28 — Figure Tracing (Euler trail / circuit)
// Java: Assignment3Puzzles.solveEulerTrail() + analyzeEulerGraph(label, maxV, edges)
// Original graphs (undirected edges):
//   (a) 15 vertices, 20 edges;  (b) 12 vertices, 21 edges;  (c) K4 on 4 vertices.
//   analyzeEulerGraph:
//     build deg[] and graphConnections adjacency lists (edge id appended per edge, both ends)
//     odds = vertices 1..maxV with odd degree
//     if (odds.size() != 0 && odds.size() != 2) print IMPOSSIBLE (odd vertices: odds); return
//     start = odds.isEmpty() ? 1 : odds.get(0)
//     Hierholzer with explicit stack: while stack not empty:
//         u = stack.peek(); pop already-used edges from the end of adj[u];
//         if adj[u] empty -> trail.add(stack.pop()); else pop last edge (v,id), mark used, stack.push(v)
//     Collections.reverse(trail); print circuit / path + trail
// Translation notes: identical adjacency construction and stack order (edges are taken
// from the END of each adjacency list, last-in-first-out). Only the trace is added.
import { TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P28Draft = Record<string, never>;
export type P28Input = Record<string, never>;

export type P28Edge = [number, number];
export type P28AdjEntry = { to: number; id: number };
export type P28Result = {
  label: string;
  maxV: number;
  edges: P28Edge[];
  deg: number[];
  odds: number[];
  feasible: boolean;
  type: 'circuit' | 'path' | 'impossible';
  trail: number[] | null;
};

export type P28State = {
  phase: 'init' | 'degree' | 'start' | 'walk' | 'impossible' | 'graph-done' | 'done';
  graphIndex: number;
  label: string;
  maxV: number;
  edges: P28Edge[];
  deg: number[];
  odds: number[];
  feasible: boolean;
  adj: P28AdjEntry[][];
  visited: boolean[];
  stack: number[];
  trail: number[];
  current?: number;
  action?: 'start' | 'push' | 'pop' | 'impossible';
  edgeId?: number;
  from?: number;
  to?: number;
  skipped?: number;
  results: P28Result[];
  message: string;
};

const GRAPHS: { label: string; maxV: number; edges: P28Edge[] }[] = [
  {
    label: '(a)',
    maxV: 15,
    edges: [
      [1, 2], [2, 10], [10, 9], [9, 13], [13, 12], [12, 15], [15, 14], [14, 6], [6, 7], [7, 3],
      [3, 4], [4, 1], [4, 5], [5, 9], [9, 8], [8, 12], [12, 11], [11, 7], [7, 8], [8, 4],
    ],
  },
  {
    label: '(b)',
    maxV: 12,
    edges: [
      [3, 4], [4, 7], [7, 11], [11, 10], [10, 9], [9, 6], [6, 2], [2, 3], [3, 7], [7, 10], [10, 6],
      [6, 3], [3, 10], [2, 1], [1, 4], [4, 8], [8, 11], [11, 12], [12, 9], [9, 5], [5, 2],
    ],
  },
  {
    label: '(c) [K4 sample]',
    maxV: 4,
    edges: [
      [1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4],
    ],
  },
];

const cloneGrid = (g: P28AdjEntry[][]) => g.map((list) => list.map((e) => ({ ...e })));

function buildGraph(maxV: number, edges: P28Edge[]): { deg: number[]; adj: P28AdjEntry[][] } {
  const deg = new Array<number>(maxV + 1).fill(0);
  const adj: P28AdjEntry[][] = Array.from({ length: maxV + 1 }, () => []);
  for (let i = 0; i < edges.length; i++) {
    const [u, v] = edges[i];
    deg[u]++;
    deg[v]++;
    adj[u].push({ to: v, id: i });
    adj[v].push({ to: u, id: i });
  }
  return { deg, adj };
}

function copyResult(r: P28Result): P28Result {
  return {
    ...r,
    edges: r.edges.map((e) => [e[0], e[1]] as P28Edge),
    deg: [...r.deg],
    odds: [...r.odds],
    trail: r.trail ? [...r.trail] : null,
  };
}

function solve(): SolveOutput {
  const tr = new TraceCollector();
  const results: P28Result[] = [];

  const first = buildGraph(GRAPHS[0].maxV, GRAPHS[0].edges);
  let live: P28State = {
    phase: 'init',
    graphIndex: 0,
    label: GRAPHS[0].label,
    maxV: GRAPHS[0].maxV,
    edges: GRAPHS[0].edges.map((e) => [e[0], e[1]]),
    deg: [...first.deg],
    odds: [],
    feasible: true,
    adj: cloneGrid(first.adj),
    visited: new Array<boolean>(GRAPHS[0].edges.length).fill(false),
    stack: [],
    trail: [],
    results: [],
    message: 'Three figures. For each: compute vertex degrees, decide Euler circuit / path / impossible, then run Hierholzer’s stack algorithm.',
  };

  tr.push(
    'Three figures to trace',
    { ...live, adj: cloneGrid(live.adj), results: [], message: live.message },
    {
      detail:
        'An undirected connected graph has an Euler circuit iff every vertex has even degree, and an Euler path iff exactly two vertices have odd degree (start at one odd vertex, end at the other). Vertices with degree 0 are ignored by the Java parity test.',
    },
  );

  for (let gi = 0; gi < GRAPHS.length; gi++) {
    const g = GRAPHS[gi];
    const { deg, adj } = buildGraph(g.maxV, g.edges);
    const odds: number[] = [];
    for (let v = 1; v <= g.maxV; v++) if (deg[v] % 2 === 1) odds.push(v);

    const baseSnap = (extra: Partial<P28State>): P28State => ({
      ...live,
      graphIndex: gi,
      label: g.label,
      maxV: g.maxV,
      edges: g.edges.map((e) => [e[0], e[1]]),
      deg: [...deg],
      odds: [...odds],
      adj: cloneGrid(adj),
      visited: [...(extra.visited ?? [])],
      stack: [...(extra.stack ?? [])],
      trail: [...(extra.trail ?? [])],
      results: results.map(copyResult),
      ...extra,
    });

    tr.push(
      `Figure ${g.label}: compute degrees (${g.maxV} vertices, ${g.edges.length} edges)`,
      baseSnap({
        phase: 'degree',
        feasible: odds.length === 0 || odds.length === 2,
        visited: new Array<boolean>(g.edges.length).fill(false),
        stack: [],
        trail: [],
        adj: cloneGrid(adj),
        message: `Degree parity: odd-degree vertices = [${odds.join(', ')}] (${odds.length}). ${
          odds.length === 0 ? 'Zero odd vertices → Euler circuit exists, start at vertex 1.' : odds.length === 2 ? 'Exactly two odd vertices → Euler path exists, start at the first odd vertex.' : 'Not 0 or 2 odd vertices → Euler trail is impossible; skip the walk.'
        }`,
      }),
      {
        detail: `deg[] is filled by adding 1 at both ends of every edge. ${
          odds.length === 0
            ? 'All degrees even: the walk may start anywhere; Java picks vertex 1.'
            : odds.length === 2
              ? `Odd vertices [${odds.join(', ')}]: an Euler path must start at one of them (Java starts at ${odds[0]}) and end at the other.`
              : `Odd vertices [${odds.join(', ')}]: there are ${odds.length}, so no Euler trail exists.`
        }`,
        important: odds.length !== 0 && odds.length !== 2,
      },
    );

    if (odds.length !== 0 && odds.length !== 2) {
      const res: P28Result = { label: g.label, maxV: g.maxV, edges: g.edges.map((e) => [e[0], e[1]]), deg: [...deg], odds: [...odds], feasible: false, type: 'impossible', trail: null };
      results.push(res);
      tr.push(
        `Figure ${g.label}: IMPOSSIBLE (odd vertices: [${odds.join(', ')}])`,
        {
          ...baseSnap({ phase: 'impossible', feasible: false, adj: cloneGrid(adj), visited: [], stack: [], trail: [], results: results.map(copyResult) }),
          action: 'impossible',
          message: `Figure ${g.label}: IMPOSSIBLE (odd vertices: [${odds.join(', ')}]).`,
        },
        { detail: `An Euler trail uses each edge once, entering and leaving every intermediate vertex in pairs; only the start and end may have odd degree. ${odds.length} odd vertices > 2 makes it impossible.`, important: true },
      );
      continue;
    }

    // --- Hierholzer exactly as Java's analyzeEulerGraph ---
    const visited = new Array<boolean>(g.edges.length).fill(false);
    const stack: number[] = [];
    const trail: number[] = [];
    const adjLive = cloneGrid(adj);
    const start = odds.length === 0 ? 1 : odds[0];
    stack.push(start);

    tr.push(
      `Figure ${g.label}: start at vertex ${start} (${odds.length === 0 ? 'all degrees even — circuit' : 'first odd vertex — path'})`,
      baseSnap({ phase: 'start', feasible: true, action: 'start', visited: [...visited], stack: [...stack], trail: [...trail], adj: cloneGrid(adjLive), message: `Stack = [${stack.join(', ')}]. Hierholzer: always take the last remaining edge at the top vertex; when a vertex has no unused edges, pop it into the trail.` }),
      { detail: `stack = [${start}]. Adjacency lists are stacks too: the next edge is taken from the END of the list, so the last edge added in the input is explored first.` },
    );

    while (stack.length > 0) {
      const u = stack[stack.length - 1];
      let skipped = 0;
      while (adjLive[u].length > 0 && visited[adjLive[u][adjLive[u].length - 1].id]) {
        adjLive[u].pop();
        skipped++;
      }
      if (adjLive[u].length === 0) {
        const popped = stack.pop() as number;
        trail.push(popped);
        tr.push(
          `Pop ${popped} → trail [${trail.join(', ')}]`,
          baseSnap({ phase: 'walk', feasible: true, action: 'pop', skipped, visited: [...visited], stack: [...stack], trail: [...trail], adj: cloneGrid(adjLive), current: stack.length ? stack[stack.length - 1] : undefined, message: `Vertex ${popped} has no unused edges left, so it is appended to the trail and removed from the stack. Stack: [${stack.join(', ')}].` }),
          {
            detail: `${skipped > 0 ? `${skipped} already-used edge entr${skipped === 1 ? 'y was' : 'ies were'} discarded from the top of adj[${u}]. ` : ''}adj[${popped}] is now empty, so pop ${popped} and add it to the trail. The trail is built in reverse finishing order; it will be reversed at the end.`,
          },
        );
      } else {
        const e = adjLive[u].pop() as P28AdjEntry;
        visited[e.id] = true;
        stack.push(e.to);
        tr.push(
          `Edge #${e.id} (${u}–${e.to}): push ${e.to}`,
          baseSnap({ phase: 'walk', feasible: true, action: 'push', skipped, edgeId: e.id, from: u, to: e.to, visited: [...visited], stack: [...stack], trail: [...trail], adj: cloneGrid(adjLive), current: e.to, message: `At ${u}: take the last adjacency entry → edge #${e.id} to ${e.to}, mark it used, push ${e.to}.` }),
          {
            detail: `${skipped > 0 ? `${skipped} already-used entr${skipped === 1 ? 'y was' : 'ies were'} discarded at adj[${u}]. ` : ''}adj[${u}] top edge (#${e.id}) has unused id, so remove it from adj[${u}], mark used[${e.id}] = true and push ${e.to}. Stack: [${stack.join(', ')}].`,
            important: stack.length > 0 && visited.every(Boolean) && adjLive[stack[stack.length - 1]].length === 0,
          },
        );
      }
    }

    trail.reverse();
    const type: P28Result['type'] = odds.length === 0 ? 'circuit' : 'path';
    const res: P28Result = { label: g.label, maxV: g.maxV, edges: g.edges.map((e) => [e[0], e[1]]), deg: [...deg], odds: [...odds], feasible: true, type, trail: [...trail] };
    results.push(res);
    tr.push(
      `Figure ${g.label}: ${type === 'circuit' ? 'Euler circuit' : `Euler path (odds [${odds.join(', ')}])`} → reverse trail`,
      baseSnap({ phase: 'graph-done', feasible: true, action: 'pop', visited: [...visited], stack: [], trail: [...trail], adj: cloneGrid(adjLive), results: results.map(copyResult), message: `The stack is empty. Reversing the pop order gives the final trail of ${trail.length} vertices (${g.edges.length} edges).` }),
      { detail: `Trail (${trail.length} vertices): [${trail.join(', ')}]. Every edge was used exactly once.`, important: true },
    );
  }

  const finalState: P28State = {
    phase: 'done',
    graphIndex: GRAPHS.length - 1,
    label: GRAPHS[GRAPHS.length - 1].label,
    maxV: GRAPHS[GRAPHS.length - 1].maxV,
    edges: GRAPHS[GRAPHS.length - 1].edges.map((e) => [e[0], e[1]]),
    deg: results[results.length - 1].deg,
    odds: results[results.length - 1].odds,
    feasible: results[results.length - 1].feasible,
    adj: [],
    visited: [],
    stack: [],
    trail: results[results.length - 1].trail ? [...(results[results.length - 1].trail as number[])] : [],
    results: results.map(copyResult),
    message: 'All three figures processed.',
  };
  tr.push('All three figures analysed', finalState, {
    detail: `(a) Euler circuit, (b) Euler path between ${results[1].odds.join(' and ')}, (c) K4 impossible with ${results[2].odds.length} odd vertices.`,
    important: true,
  });

  const javaOutput = results
    .map((r) => {
      if (!r.feasible) return `  Figure ${r.label}: IMPOSSIBLE (odd vertices: [${r.odds.join(', ')}])`;
      const head = r.type === 'circuit' ? 'Euler circuit' : `Euler path (odds [${r.odds.join(', ')}])`;
      return `  Figure ${r.label}: ${head}\n    [${(r.trail as number[]).join(', ')}]`;
    })
    .join('\n');

  const frames = tr.finish();
  const a = results[0];
  return {
    ...frames,
    answer: `(a) circuit · (b) path [${results[1].odds.join(', ')}] · (c) impossible`,
    answerLabel: 'Euler trails for the three figures',
    summary: `(a) Every vertex has even degree → Euler circuit (${(a.trail as number[]).length} vertices). (b) Exactly two odd vertices [${results[1].odds.join(', ')}] → Euler path. (c) K4 has four odd vertices → impossible.`,
    checks: [
      { label: '(a) Euler circuit: starts and ends at 1', value: `${(a.trail as number[])[0]} → ${(a.trail as number[])[(a.trail as number[]).length - 1]}`, ok: (a.trail as number[])[0] === 1 && (a.trail as number[])[(a.trail as number[]).length - 1] === 1 },
      { label: '(a) Uses all 20 edges once', value: `${(a.trail as number[]).length - 1} edges`, ok: (a.trail as number[]).length - 1 === a.edges.length },
      { label: '(b) Euler path uses all 21 edges once, odd endpoints', value: `${(results[1].trail as number[]).length - 1} edges`, ok: (results[1].trail as number[]).length - 1 === results[1].edges.length },
      { label: '(c) K4 rejected with 4 odd vertices', value: `[${results[2].odds.join(', ')}]`, ok: results[2].odds.length === 4 && !results[2].feasible },
    ],
    metrics: [
      { label: 'Figure (a)', value: 'Euler circuit' },
      { label: 'Figure (b)', value: 'Euler path' },
      { label: 'Figure (c)', value: 'Impossible' },
      { label: '(a) trail length', value: `${(a.trail as number[]).length} vertices` },
      { label: '(b) trail length', value: `${(results[1].trail as number[]).length} vertices` },
    ],
    explanation: [
      'An Euler circuit is a closed walk that uses every edge exactly once; an Euler path uses every edge exactly once without needing to return. They exist only when the graph is connected (ignoring isolated vertices) and the degree parity condition holds.',
      'Degree condition: every time a trail visits an intermediate vertex it uses one edge to enter and one to leave, so those edges pair up. Only the two endpoints of an open trail may have odd degree. Therefore: 0 odd vertices → Euler circuit; exactly 2 odd vertices → Euler path starting at one odd vertex; anything else → impossible.',
      'For (a) and (b) all vertices have even degree or exactly two are odd, so the Java code proceeds. For (c), K4 has degree 3 at all four vertices → four odd vertices → the Java prints IMPOSSIBLE and stops.',
      'Hierholzer’s algorithm (iterative stack version): push the start vertex. Repeatedly look at the stack top u; drop adjacency entries whose edge is already used; if any edges remain at u, take one, mark it used and push the other endpoint. If none remain, pop u into the trail.',
      'When the stack becomes empty, the trail is the Euler trail written backwards (in order of finishing). Reversing it gives a valid walk using every edge once. The Java code takes edges from the END of each adjacency list, so the order of exploration is last-in-first-out — this app does the same, which is why the trails match the original output exactly.',
      'Complexity: O(V + E) with adjacency lists (every edge and vertex is pushed/popped a constant number of times); space O(V + E).',
    ],
    javaOutput,
  };
}

export const p28: PuzzleLogic<P28Draft, P28Input> = {
  defaultDraft: {},
  parse: () => ({}),
  solve,
};
