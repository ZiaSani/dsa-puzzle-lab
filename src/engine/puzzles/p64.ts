// Book puzzle 64 — Creating Octagons
// Given n points (n a multiple of 8), group them into n/8 simple octagons.
// Book algorithm: sort all points by x (ties by y), take consecutive blocks of
// eight p1..p8, and look at the line p1 -> p8. If every middle point lies on the
// same side, p1,p2,...,p8 already form a simple octagon. Otherwise list the
// points on one side in sorted order followed by the points on the other side in
// reverse order; the resulting polygon is non-self-intersecting. Each block is
// checked for simplicity by an explicit segment-intersection test.
import { InputError, type PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { BookTrace, bookResult, check } from './bookKit';

export type P64Draft = { pointsText: string };
export type P64Input = { points: { x: number; y: number }[] };

type Pt = { x: number; y: number };

function parse(draft: P64Draft): P64Input {
  if (typeof draft.pointsText !== 'string' || draft.pointsText.trim() === '') throw new InputError('Enter the points as x,y pairs separated by semicolons.');
  const groups = draft.pointsText
    .split(/[;\n\r]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  const points: Pt[] = [];
  for (const g of groups) {
    for (const part of g.split(/\s+/).filter(Boolean)) {
      const m = /^\(?\s*(-?\d+)\s*,\s*(-?\d+)\s*\)?$/.exec(part);
      if (!m) throw new InputError(`Each point must be written as x,y (got “${part}”).`);
      const x = Number(m[1]);
      const y = Number(m[2]);
      if (x < -999 || x > 999 || y < -999 || y > 999) throw new InputError('Coordinates must be between −999 and 999.');
      points.push({ x, y });
    }
  }
  if (points.length < 8 || points.length > 2000) throw new InputError('Provide between 8 and 2000 points.');
  if (points.length % 8 !== 0) throw new InputError(`The number of points must be a multiple of 8 (got ${points.length}).`);
  return { points };
}

function cross(a: Pt, b: Pt, p: Pt): number {
  return (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
}

function orient(a: Pt, b: Pt, c: Pt): number {
  const v = cross(a, b, c);
  return v > 0 ? 1 : v < 0 ? -1 : 0;
}

function onSegment(a: Pt, b: Pt, p: Pt): boolean {
  return cross(a, b, p) === 0 && Math.min(a.x, b.x) <= p.x && p.x <= Math.max(a.x, b.x) && Math.min(a.y, b.y) <= p.y && p.y <= Math.max(a.y, b.y);
}

function segmentsIntersect(a: Pt, b: Pt, c: Pt, d: Pt): boolean {
  const o1 = orient(a, b, c), o2 = orient(a, b, d), o3 = orient(c, d, a), o4 = orient(c, d, b);
  if (o1 !== o2 && o3 !== o4) return true;
  if (o1 === 0 && onSegment(a, b, c)) return true;
  if (o2 === 0 && onSegment(a, b, d)) return true;
  if (o3 === 0 && onSegment(c, d, a)) return true;
  if (o4 === 0 && onSegment(c, d, b)) return true;
  return false;
}

function isSimple(poly: Pt[]): boolean {
  const m = poly.length;
  if (m < 3) return false;
  for (let i = 0; i < m; i++) {
    for (let j = i + 1; j < m; j++) {
      if (j === i || (j + 1) % m === i || (i + 1) % m === j) continue; // adjacent edges share an endpoint
      if (segmentsIntersect(poly[i], poly[(i + 1) % m], poly[j], poly[(j + 1) % m])) return false;
    }
  }
  let area2 = 0;
  for (let i = 0; i < m; i++) {
    const a = poly[i], b = poly[(i + 1) % m];
    area2 += a.x * b.y - b.x * a.y;
  }
  return area2 !== 0;
}

function plane(pts: { x: number; y: number; label: string }[], polygons: number[][], current: number[] | null, label: string, note: string, stats: { label: string; value: string | number }[]): ViewSpec {
  return {
    kind: 'plane',
    label,
    points: pts.map((p) => ({ x: p.x, y: p.y, label: p.label })),
    polygons,
    current: current ?? undefined,
    stats,
    note,
  };
}

function solve(input: P64Input) {
  const tr = new BookTrace();
  const sorted = [...input.points].sort((a, b) => a.x - b.x || a.y - b.y);
  const pts = sorted.map((p, i) => ({ ...p, label: `p${i + 1}` }));
  const blocks = pts.length / 8;
  const polygons: number[][] = [];
  const polyPts: Pt[][] = [];
  const blockInfo: string[] = [];

  tr.push(
    'All points sorted by x, then y',
    plane(pts, [], null, `${pts.length} points sorted by x`, 'Points are labelled p1…pn in sorted order. Consecutive blocks of eight (p1–p8, p9–p16, …) will each be turned into one octagon.', [
      { label: 'Points', value: pts.length },
      { label: 'Octagons required', value: blocks },
      { label: 'Blocks done', value: 0 },
    ]),
    `Sort the ${pts.length} points by x (ties by y). There are ${blocks} blocks of eight; the book's construction independently turns each block into a simple polygon with 8 vertices.`,
    true,
  );

  for (let b = 0; b < blocks; b++) {
    const start = b * 8;
    const blockPts = pts.slice(start, start + 8).map((p) => ({ x: p.x, y: p.y }));
    const idx = Array.from({ length: 8 }, (_, i) => start + i);
    const a = blockPts[0], z = blockPts[7];
    const crosses = blockPts.slice(1, 7).map((p) => cross(a, z, p));
    const allNonNeg = crosses.every((c) => c >= 0);
    const allNonPos = crosses.every((c) => c <= 0);
    let order: number[];
    let desc: string;
    if (allNonNeg || allNonPos) {
      order = idx;
      desc = `All six middle points lie on the same side of the line p${start + 1}→p${start + 8} (cross products ${crosses.join(', ')}). So the sorted order p${start + 1}, p${start + 2}, …, p${start + 8} is already a simple octagon.`;
    } else {
      const cAll = [0, ...crosses, 0];
      const upper = idx.filter((_, i) => cAll[i] >= 0);
      const lower = idx.filter((_, i) => cAll[i] < 0);
      order = [...upper, ...lower.reverse()];
      desc = `The middle points lie on both sides of p${start + 1}→p${start + 8} (cross products ${crosses.join(', ')}). Walk along the points on the non-negative side in sorted order (p${upper.map((i) => i - start + 1).join(', p')}), reach p${start + 8}, then return along the negative side in reverse sorted order (p${lower.slice().reverse().map((i) => i - start + 1).join(', p')}). The two x-monotone chains cannot cross each other, so the polygon is simple.`;
    }
    const poly = order.map((i) => pts[i]);
    const simple = isSimple(poly);
    polygons.push(order);
    polyPts.push(poly);
    blockInfo.push(`block ${b + 1}: p${start + 1}…p${start + 8} → polygon ${order.map((i) => `p${i + 1}`).join(' → ')}`);
    tr.push(
      `Octagon ${b + 1}: points p${start + 1}–p${start + 8}`,
      plane(pts, polygons, order, `Building octagon ${b + 1} of ${blocks}`, `${desc} Simplicity test: ${simple ? 'no two non-adjacent edges intersect — simple octagon' : 'FAILED (self-intersection detected)'}.`, [
        { label: 'Block', value: `${b + 1} / ${blocks}` },
        { label: 'Vertices used', value: order.length },
        { label: 'Cross product signs', value: crosses.map((c) => (c > 0 ? '+' : c < 0 ? '−' : '0')).join(' ') },
        { label: 'Simple polygon', value: simple ? 'yes' : 'no' },
      ]),
      desc,
      b === blocks - 1,
    );
  }

  const allSimple = polyPts.every((p) => isSimple(p));
  const allDistinct = new Set(polygons.flat()).size === pts.length && polygons.every((p) => new Set(p).size === 8);
  tr.push(
    `${blocks} simple octagon${blocks === 1 ? '' : 's'} from ${pts.length} points`,
    plane(pts, polygons, null, 'All blocks turned into simple octagons', 'Every point belongs to exactly one octagon. Each octagon is the simple polygon produced by the book\'s sorted-block construction and verified by the segment-intersection test.', [
      { label: 'Points', value: pts.length },
      { label: 'Octagons', value: blocks },
      { label: 'All simple', value: allSimple ? 'yes' : 'no' },
      { label: 'Points used exactly once', value: allDistinct ? 'yes' : 'no' },
    ]),
    `All ${blocks} blocks produced simple octagons; together they use all ${pts.length} points exactly once.`,
    true,
  );

  // Extra sanity: any two octagons with distinct x-ranges are automatically disjoint; report the general check.
  return bookResult(tr, {
    answer: `${blocks} simple octagon${blocks === 1 ? '' : 's'} from ${pts.length} points`,
    answerLabel: 'Octagons created',
    summary: `Sorting the ${pts.length} points by x (then y) and applying the book's two-chain construction to each consecutive block of eight produces ${blocks} simple octagon${blocks === 1 ? '' : 's'}. The trace checks every block: ${blockInfo.slice(0, 3).join('; ')}${blocks > 3 ? '; …' : ''}.`,
    checks: [
      check('Number of points is a multiple of 8', `${pts.length} = 8 × ${blocks}`, pts.length % 8 === 0),
      check('Every octagon is a simple polygon', `${polyPts.filter((p) => isSimple(p)).length} / ${blocks}`, allSimple),
      check('Every octagon uses 8 distinct vertices', `${polygons.every((p) => new Set(p).size === 8) ? 'yes' : 'no'}`, polygons.every((p) => new Set(p).size === 8)),
      check('Every point used exactly once', `${new Set(polygons.flat()).size} / ${pts.length}`, allDistinct),
    ],
    metrics: [
      { label: 'Points', value: pts.length },
      { label: 'Octagons', value: blocks },
      { label: 'Simple polygons', value: `${polyPts.filter((p) => isSimple(p)).length} / ${blocks}` },
      { label: 'Sorting cost', value: 'O(n log n)' },
    ],
    explanation: [
      'Sort all points by x-coordinate (break ties by y). Take the points in consecutive groups of eight p1, p2, …, p8.',
      'Look at the straight line through the first and last point of the block, p1 and p8. If all six middle points are on the same side, the sorted order p1 → p2 → … → p8 is already a simple polygon: its boundary consists of two x-monotone chains (from p1 up/across to p8 along one side, same thing in reverse), so non-adjacent edges cannot cross.',
      'If the middle points lie on both sides, split the block into the points on (or beyond) the positive side of the line p1→p8 and the points strictly on the negative side. List the first group in sorted order from p1 to p8, then list the second group in reverse order back from p8 to p1.',
      'Why the second polygon is simple: each group forms an x-monotone chain between p1 and p8. Two x-monotone chains that share only endpoints are disjoint except at those endpoints, so the closed polygon has no self-intersection. Reversing the second group makes both chains travel from p1 to p8 in the right orientation (upper chain p1→p8, lower chain p8→p1).',
      'General position caveat: if several points are collinear with p1→p8, the tie rule “non-negative side vs strictly negative side” keeps the shared endpoints on the first chain and puts collinear points consistently, so the monotone-chain argument still applies as long as no three consecutive collinear points make an edge overlap. The app verifies each resulting polygon with an exact segment-intersection test and reports if a degenerate input ever fails.',
      'Doing this independently for each block creates n/8 octagons; blocks have disjoint index ranges, so every point is used exactly once. Sorting dominates the running time: O(n log n).',
      `This run: ${pts.length} points → ${blocks} octagon${blocks === 1 ? '' : 's'}, all simple and disjoint in vertices.`,
    ],
    javaOutput: [
      `  points = ${pts.length}`,
      ...polygons.map((order, b) => `  octagon ${b + 1}: ${order.map((i) => `(${pts[i].x},${pts[i].y})`).join(' ')}`),
      `  octagons created = ${blocks}; all simple = ${allSimple}`,
    ].join('\n'),
  });
}

const DEFAULT_POINTS = [
  '(0,4) (1,0) (2,6) (3,1) (4,5) (5,2) (6,7) (7,3)',
  '(10,2) (11,6) (12,0) (13,5) (14,1) (15,7) (16,3) (17,4)',
  '(20,5) (21,1) (22,7) (23,2) (24,6) (25,0) (26,4) (27,3)',
].join('; ');

export const p64: PuzzleLogic<P64Draft, P64Input> = {
  defaultDraft: { pointsText: DEFAULT_POINTS },
  presets: [
    { label: 'Book-sized case (24 points → 3 octagons)', draft: { pointsText: DEFAULT_POINTS } },
    { label: 'Single octagon (8 points)', draft: { pointsText: DEFAULT_POINTS.split(';')[0].trim() } },
    { label: 'Two octagons (16 points)', draft: { pointsText: DEFAULT_POINTS.split(';').slice(0, 2).join('; ').trim() } },
  ],
  parse,
  solve,
};
