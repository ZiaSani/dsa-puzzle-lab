export type CategoryId = 'graph' | 'dp' | 'backtracking' | 'greedy' | 'math' | 'matrix' | 'searching';
export type Difficulty = 'Warm-up' | 'Intermediate' | 'Advanced' | 'Expert';

export type CategoryInfo = {
  id: CategoryId;
  name: string;
  short: string;
  blurb: string;
};

export const CATEGORIES: CategoryInfo[] = [
  { id: 'graph', name: 'Graph algorithms', short: 'Graph', blurb: 'Search, shortest paths and traversals over explicit or implicit graphs.' },
  { id: 'dp', name: 'Dynamic Programming', short: 'DP', blurb: 'Reusable subproblems, tables and parent pointers that rebuild the answer.' },
  { id: 'backtracking', name: 'Backtracking', short: 'Backtracking', blurb: 'Systematic search with pruning: place, recurse, undo, and prove impossibility.' },
  { id: 'greedy', name: 'Greedy & optimization', short: 'Greedy', blurb: 'Local rules, lower bounds and invariants that add up to a provably optimal answer.' },
  { id: 'math', name: 'Mathematical & logical', short: 'Math & logic', blurb: 'Number theory, parity, counting and invariants behind puzzle answers.' },
  { id: 'matrix', name: 'Matrix & geometry', short: 'Matrix', blurb: 'Grids, boards and shapes — dissections, colourings and tight packings.' },
  { id: 'searching', name: 'Searching & sorting', short: 'Search & sort', blurb: 'Decision trees, two pointers and partitioning in linear or logarithmic time.' },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryInfo> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c]),
) as Record<CategoryId, CategoryInfo>;

export function categoryCounts(puzzles: { category: CategoryId }[]): Record<CategoryId | 'all', number> {
  const counts = { all: puzzles.length } as Record<CategoryId | 'all', number>;
  for (const c of CATEGORIES) {
    counts[c.id] = puzzles.filter((p) => p.category === c.id).length;
  }
  return counts;
}
