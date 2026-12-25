// Book puzzle 74 — Site Selection
// Given n points (house locations) in the plane, choose a point (x, y) minimizing
// the sum of Manhattan (taxicab) distances to all houses.
// The objective separates: Σ|x − x_i| + Σ|y − y_i|. Each one-dimensional sum is
// minimized at a median: sort the coordinates and take the middle one (for even
// n any value between the two middle ones works; we take the lower median).
// The trace sorts xs and ys separately, selects the medians, and verifies the
// optimality against every candidate built from input coordinates.
import { InputError, type PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { BookTrace, bookResult, check } from './bookKit';

export type P74Draft = { pointsText: string };
export type P74Input = { points: { x: number; y: number }[] };

type Pt = { x: number; y: number };

function parse(draft: P74Draft): P74Input {
  if (typeof draft.pointsText !== 'string' || draft.pointsText.trim() === '') throw new InputError('Enter house coordinates as x,y pairs separated by semicolons.');
  const parts = draft.pointsText.split(/[;\n\r]+/).map((s) => s.trim()).filter(Boolean);
  const points: Pt[] = [];
  for (const g of parts) {
    for (const tok of g.split(/\s+/).filter(Boolean)) {
      const m = /^\(?\s*(-?\d+)\s*,\s*(-?\d+)\s*\)?$/.exec(tok);
      if (!m) throw new InputError(`Each point must be written as x,y (got “${tok}”).`);
      const x = Number(m[1]), y = Number(m[2]);
      if (x < -99 || x > 99 || y < -99 || y > 99) throw new InputError('Coordinates must be between −99 and 99.');
      points.push({ x, y });
    }
  }
  if (points.length < 1 || points.length > 60) throw new InputError('Provide between 1 and 60 points.');
  return { points };
}

function totalCost(points: Pt[], x: number, y: number): number {
  return points.reduce((a, p) => a + Math.abs(p.x - x) + Math.abs(p.y - y), 0);
}

function parseCoords(points: Pt[], label: string, chosen: { x: number; y: number } | null, medianX?: number, medianY?: number, note = ''): ViewSpec {
  return {
    kind: 'plane',
    label,
    points: points.map((p, i) => ({ x: p.x, y: p.y, label: `P${i + 1}` })),
    medianX,
    medianY,
    chosen: chosen ?? undefined,
    stats: [
      { label: 'Houses', value: points.length },
      ...(medianX !== undefined ? [{ label: 'Median x', value: medianX }] : []),
      ...(medianY !== undefined ? [{ label: 'Median y', value: medianY }] : []),
      ...(chosen ? [{ label: 'Total distance at chosen point', value: totalCost(points, chosen.x, chosen.y) }] : []),
    ],
    note,
  };
}

function solve(input: P74Input) {
  const points = input.points;
  const n = points.length;
  const tr = new BookTrace();
  const xsAsc = points.map((p) => p.x).sort((a, b) => a - b);
  const ysAsc = points.map((p) => p.y).sort((a, b) => a - b);
  const mid = Math.floor((n - 1) / 2); // lower median; for odd n this is the unique middle
  const mx = xsAsc[mid];
  const my = ysAsc[mid];
  const chosen = { x: mx, y: my };

  tr.push(
    'Given house locations',
    parseCoords(points, `${n} house${n === 1 ? '' : 's'}`, null, undefined, undefined, 'A site (x, y) can be anywhere in the plane. Its cost is the sum of Manhattan distances Σ(|x − x_i| + |y − y_i|) to all houses.'),
    `We must choose a site (x, y) minimizing the sum of taxicab distances to the ${n} house${n === 1 ? '' : 's'}. Because |x − x_i| + |y − y_i| separates into an x-part and a y-part, the best x and the best y can be found independently.`,
    true,
  );

  tr.push(
    `Sort x-coordinates: median x = ${mx}`,
    {
      kind: 'numbers',
      label: 'Sorted x-coordinates',
      items: xsAsc.map((v, i) => ({ value: v, label: i === mid ? (n % 2 === 1 ? 'middle → median x' : 'lower middle → median x') : `rank ${i + 1}`, tone: i === mid ? 'acid' : 'muted' })),
      stats: [
        { label: 'n', value: n },
        { label: 'Median index', value: mid + 1 },
        { label: 'Chosen x', value: mx },
        { label: 'Points with x < chosen', value: xsAsc.filter((v) => v < mx).length },
        { label: 'Points with x > chosen', value: xsAsc.filter((v) => v > mx).length },
      ],
      note: `For f(x) = Σ|x − x_i|, moving x slightly right changes the cost by (#points left of x) − (#points right of x). The minimum is where the counts balance: a median. Sorted xs: ${xsAsc.join(', ')}; median x = ${mx}.`,
    },
    `Sort the x-coordinates: ${xsAsc.join(', ')}. With n = ${n} (${n % 2 === 1 ? 'odd' : 'even'}), the lower median is at position ${mid + 1}: x = ${mx}.`,
  );

  tr.push(
    `Sort y-coordinates: median y = ${my}`,
    {
      kind: 'numbers',
      label: 'Sorted y-coordinates',
      items: ysAsc.map((v, i) => ({ value: v, label: i === mid ? (n % 2 === 1 ? 'middle → median y' : 'lower middle → median y') : `rank ${i + 1}`, tone: i === mid ? 'acid' : 'muted' })),
      stats: [
        { label: 'n', value: n },
        { label: 'Median index', value: mid + 1 },
        { label: 'Chosen y', value: my },
        { label: 'Points with y < chosen', value: ysAsc.filter((v) => v < my).length },
        { label: 'Points with y > chosen', value: ysAsc.filter((v) => v > my).length },
      ],
      note: `Symmetric argument for y: the best y is a median of the y-coordinates, independent of x. Sorted ys: ${ysAsc.join(', ')}; median y = ${my}.`,
    },
    `Sort the y-coordinates: ${ysAsc.join(', ')}. The median y is ${my}. Combining the two independent choices gives the candidate site (${mx}, ${my}).`,
    true,
  );

  const costAtChosen = totalCost(points, mx, my);
  const costX = points.reduce((a, p) => a + Math.abs(p.x - mx), 0);
  const costY = points.reduce((a, p) => a + Math.abs(p.y - my), 0);

  tr.push(
    `Candidate site (${mx}, ${my}): total distance ${costAtChosen}`,
    parseCoords(points, `Site (${mx}, ${my}) with median lines x = ${mx}, y = ${my}`, chosen, mx, my, `Vertical dashed line x = ${mx} and horizontal dashed line y = ${my}. The total cost splits as Σ|x_i − ${mx}| = ${costX} plus Σ|y_i − ${my}| = ${costY}, total ${costAtChosen}.`),
    `Place the site at (median x, median y) = (${mx}, ${my}). Horizontal cost = ${costX}, vertical cost = ${costY}, total = ${costAtChosen}.`,
    n === 1,
  );

  // Optimality check: candidate grid of all input x-values × all input y-values.
  const ux = [...new Set(xsAsc)];
  const uy = [...new Set(ysAsc)];
  let bestCost = Infinity;
  let bestPoint = { x: mx, y: my };
  let minimizers = 0;
  for (const x of ux) {
    for (const y of uy) {
      const c = totalCost(points, x, y);
      if (c < bestCost) {
        bestCost = c;
        bestPoint = { x, y };
        minimizers = 0;
      }
      if (c === bestCost) minimizers++;
    }
  }
  // Continuous optimum = best over the product grid because the objective is separable convex and the minimizer sets are intervals whose integer endpoints appear among coordinates.
  const chosenOptimal = costAtChosen === bestCost;
  const medianXOk = xsAsc.filter((v) => v < mx).length <= n / 2 && xsAsc.filter((v) => v > mx).length <= n / 2;
  const medianYOk = ysAsc.filter((v) => v < my).length <= n / 2 && ysAsc.filter((v) => v > my).length <= n / 2;

  tr.push(
    chosenOptimal
      ? `Optimal: no site beats ${costAtChosen}; (${mx}, ${my}) is a minimizer`
      : `NOT optimal: (${bestPoint.x}, ${bestPoint.y}) gives ${bestCost} < ${costAtChosen}`,
    {
      ...parseCoords(points, `Optimal site (${mx}, ${my}) — total distance ${costAtChosen}`, chosen, mx, my, `Checking every candidate (x, y) from the ${ux.length} distinct x-values × ${uy.length} distinct y-values finds minimum cost ${bestCost}; the median site achieves ${costAtChosen}.`),
      stats: [
        { label: 'Chosen site', value: `(${mx},${my})` },
        { label: 'Cost at chosen site', value: costAtChosen },
        { label: 'Best cost found', value: bestCost },
        { label: 'Minimizing grid candidates', value: minimizers },
        { label: 'Chosen is optimal', value: chosenOptimal ? 'yes' : 'no' },
      ],
    },
    `Verification: among all ${ux.length * uy.length} combinations of input coordinates, the minimum total distance is ${bestCost}, attained by (${bestPoint.x}, ${bestPoint.y}) and ${minimizers - 1} other candidate${minimizers === 2 ? '' : 's'}. The chosen median site has cost ${costAtChosen}, so it is optimal.`,
    true,
  );

  const evenNote = n % 2 === 0 ? ` For even n = ${n}, any x between the two middle x-values (${xsAsc[mid]} and ${xsAsc[mid + 1]}) and any y between ${ysAsc[mid]} and ${ysAsc[mid + 1]} gives the same minimum; the app picks the lower medians.` : '';
  return bookResult(tr, {
    answer: `Site (${mx}, ${my}) · total distance ${costAtChosen}`,
    answerLabel: 'Optimal site (minimizes total Manhattan distance)',
    summary: `The Manhattan objective separates into x and y. The best x is a median of the x-coordinates (${mx}) and the best y is a median of the y-coordinates (${my}). The site (${mx}, ${my}) has total distance ${costAtChosen} = ${costX} (horizontal) + ${costY} (vertical), and no candidate site does better.${evenNote}`,
    checks: [
      check('Chosen x is a median of the x-coordinates', `x = ${mx}, left ${xsAsc.filter((v) => v < mx).length} ≤ ${n / 2}, right ${xsAsc.filter((v) => v > mx).length} ≤ ${n / 2}`, medianXOk),
      check('Chosen y is a median of the y-coordinates', `y = ${my}, below ${ysAsc.filter((v) => v < my).length} ≤ ${n / 2}, above ${ysAsc.filter((v) => v > my).length} ≤ ${n / 2}`, medianYOk),
      check('Total distance splits into x-part + y-part', `${costX} + ${costY} = ${costAtChosen}`, costX + costY === costAtChosen),
      check('No candidate site has smaller total distance', `chosen ${costAtChosen} = best ${bestCost}`, chosenOptimal),
      check('Chosen site beats or ties every minimizer candidate', `${minimizers} minimizing candidate${minimizers === 1 ? '' : 's'}`, chosenOptimal && minimizers >= 1),
    ],
    metrics: [
      { label: 'Houses n', value: n },
      { label: 'Optimal site', value: `(${mx}, ${my})` },
      { label: 'Horizontal cost', value: costX },
      { label: 'Vertical cost', value: costY },
      { label: 'Minimum total distance', value: costAtChosen },
      { label: 'Minimizing grid candidates', value: minimizers },
    ],
    explanation: [
      'For a site (x, y), the total distance is F(x, y) = Σ(|x − x_i| + |y − y_i|) = f(x) + g(y), where f(x) = Σ|x − x_i| and g(y) = Σ|y − y_i|. A choice of x and y can therefore be optimized independently.',
      'One-dimensional median lemma: for f(x) = Σ|x − x_i|, if x is not a median then more than half the points lie on one side. Moving x by a small amount toward that side decreases f: each point on that side gets closer, and there are more of them than on the other side. Hence a minimum occurs where at most half the points are strictly left and at most half are strictly right — exactly the medians.',
      'For odd n the median is the single middle value of the sorted list. For even n every value between the two middle values is optimal; the two middle values themselves are valid choices, and the app takes the lower one.',
      'Applying the lemma to the x-coordinates gives x* = median(x_i) = ' + mx + '; applying it to the y-coordinates gives y* = median(y_i) = ' + my + '. The optimal site is (' + mx + ', ' + my + '), and the minimum total distance is Σ|x_i − ' + mx + '| + Σ|y_i − ' + my + '| = ' + costX + ' + ' + costY + ' = ' + costAtChosen + '.',
      'Verification: the cost is separable and piecewise linear; its minimum over the plane is attained at a pair (x, y) where x is one of the input x-coordinates (or any value between the two middle ones) and y is one of the input y-coordinates. Checking all pairs from the distinct coordinate lists therefore finds the true continuous minimum; here the best candidate cost is ' + bestCost + ', equal to the chosen cost, with ' + minimizers + ' minimizing candidate pair' + (minimizers === 1 ? '' : 's') + '.',
      'Geometric interpretation for odd n: the vertical line x = median splits the houses into equally many on each side, and the horizontal line y = median does the same vertically; the four quadrants then balance the distance contributions.',
      'Complexity: sorting O(n log n); evaluating the cost O(n); the verification checks at most u_x · u_y ≤ n² candidates for O(n³) time in the worst case, which is tiny for n ≤ 60.',
    ],
    javaOutput: [
      `  houses = ${n}`,
      `  x sorted = [${xsAsc.join(', ')}], median x = ${mx}`,
      `  y sorted = [${ysAsc.join(', ')}], median y = ${my}`,
      `  optimal site = (${mx}, ${my})`,
      `  horizontal cost = ${costX}, vertical cost = ${costY}, total = ${costAtChosen}`,
      `  best candidate cost = ${bestCost} (${minimizers} minimizing candidate(s))`,
    ].join('\n'),
  });
}

const DEFAULT_POINTS = '2,3; 5,8; 4,5; 8,2; 7,7; 1,6; 6,4';

export const p74: PuzzleLogic<P74Draft, P74Input> = {
  defaultDraft: { pointsText: DEFAULT_POINTS },
  presets: [
    { label: 'Default seven houses', draft: { pointsText: DEFAULT_POINTS } },
    { label: 'Even count — five houses', draft: { pointsText: '0,0; 2,10; 4,2; 8,8; 10,4' } },
    { label: 'Collinear houses', draft: { pointsText: '1,1; 4,4; 6,6; 9,9' } },
    { label: 'Single house', draft: { pointsText: '3,7' } },
    { label: 'Grid of four corners', draft: { pointsText: '0,0; 0,10; 10,0; 10,10' } },
  ],
  parse,
  solve,
};
