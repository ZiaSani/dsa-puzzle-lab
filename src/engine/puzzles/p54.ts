// Book puzzle 54 — Cutting a Rectangular Board
// An m x n board must be cut into mn unit squares; identical pieces may be
// stacked so one straight cut passes through all of them. First make
// ceil(log2 n) vertical rounds (every piece of width > 1 is split as evenly as
// possible), then ceil(log2 m) horizontal rounds on the resulting strips.
// Total = ceil(log2 n) + ceil(log2 m), which matches the book's lower bound.
import type { PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { ceilLog2, reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P54Draft = { rows: number; cols: number };
export type P54Input = { rows: number; cols: number };

type Piece = { h: number; w: number; count: number };

function parse(draft: P54Draft): P54Input {
  return { rows: reqInt(draft.rows, 'rows (m)', 1, 16), cols: reqInt(draft.cols, 'columns (n)', 1, 16) };
}

function normalise(pieces: Piece[]): Piece[] {
  const map = new Map<string, Piece>();
  for (const p of pieces) {
    const k = `${p.h}x${p.w}`;
    const cur = map.get(k);
    if (cur) cur.count += p.count;
    else map.set(k, { ...p });
  }
  return [...map.values()].sort((a, b) => b.h - a.h || b.w - a.w);
}

function piecesView(pieces: Piece[], rows: number, cols: number, vCuts: number, hCuts: number, note: string): ViewSpec {
  const totalPieces = pieces.reduce((a, p) => a + p.count, 0);
  const units = pieces.reduce((a, p) => a + p.count * p.h * p.w, 0);
  return {
    kind: 'tokens',
    label: 'Stacked pieces (size × count)',
    items: pieces.flatMap((p) =>
      Array.from({ length: Math.min(p.count, 16) }, () => ({
        text: `${p.h}×${p.w}`,
        sub: p.count > 16 ? `×${p.count}` : undefined,
        tone: p.h === 1 && p.w === 1 ? ('muted' as const) : p.h > 1 && p.w > 1 ? ('sky' as const) : ('acid' as const),
      })),
    ),
    stats: [
      { label: 'Vertical cuts', value: vCuts },
      { label: 'Horizontal cuts', value: hCuts },
      { label: 'Total cuts', value: vCuts + hCuts },
      { label: 'Pieces on the table', value: totalPieces },
    ],
    note: `${note} Area check: ${units} unit squares = ${rows} × ${cols}.`,
  };
}

function splitRound(pieces: Piece[], axis: 'w' | 'h'): Piece[] {
  const next: Piece[] = [];
  for (const p of pieces) {
    const len = p[axis];
    if (len <= 1) {
      next.push(p);
    } else {
      const a = Math.floor(len / 2);
      const b = Math.ceil(len / 2);
      if (axis === 'w') {
        next.push({ h: p.h, w: a, count: p.count }, { h: p.h, w: b, count: p.count });
      } else {
        next.push({ h: a, w: p.w, count: p.count }, { h: b, w: p.w, count: p.count });
      }
    }
  }
  return normalise(next);
}

function solve(input: P54Input) {
  const { rows: m, cols: n } = input;
  const tr = new BookTrace();
  let pieces: Piece[] = [{ h: m, w: n, count: 1 }];
  let vCuts = 0;
  let hCuts = 0;
  const cutLog: string[] = [];
  const [short, long] = m <= n ? ['width n', 'height m'] : ['height m', 'width n'];
  void short; void long;

  tr.push(
    'One m × n board',
    piecesView(pieces, m, n, 0, 0, `${m} × ${n} board. Stacking identical pieces lets one straight cut pass through all of them.`),
    `We cut the width first, then the height. Each round stacks every piece that still has length > 1 in the cut direction and halves it, so the longest side follows L → ⌈L/2⌉.`,
    true,
  );

  // Vertical phase (split the n columns).
  while (pieces.some((p) => p.w > 1)) {
    vCuts++;
    pieces = splitRound(pieces, 'w');
    cutLog.push(`V${vCuts}`);
    tr.push(
      `Vertical cut ${vCuts}: split every piece with width > 1`,
      piecesView(pieces, m, n, vCuts, hCuts, `Stack all ${pieces.reduce((a, p) => a + (p.w > 1 ? p.count : 0), 0)} pieces whose width is still > 1 and cut the stack near the middle. Each width w becomes ⌊w/2⌋ and ⌈w/2⌉.`),
      `A piece of width w splits into ⌊w/2⌋ and ⌈w/2⌉. Repeating this round leaves every piece with width 1 after at most ⌈log₂ ${n}⌉ = ${ceilLog2(n)} vertical cuts.`,
    );
  }

  // Horizontal phase (split the m rows) on the width-1 strips.
  while (pieces.some((p) => p.h > 1)) {
    hCuts++;
    pieces = splitRound(pieces, 'h');
    cutLog.push(`H${hCuts}`);
    tr.push(
      `Horizontal cut ${hCuts}: split every strip with height > 1`,
      piecesView(pieces, m, n, vCuts, hCuts, `All pieces are now width-1 strips. Stack the ${pieces.reduce((a, p) => a + (p.h > 1 ? p.count : 0), 0)} strips taller than 1 and cut them together near the middle.`),
      `Each strip of height h becomes ⌊h/2⌋ and ⌈h/2⌉. After at most ⌈log₂ ${m}⌉ = ${ceilLog2(m)} horizontal cuts every strip has height 1 as well.`,
    );
  }

  const total = vCuts + hCuts;
  const formula = ceilLog2(n) + ceilLog2(m);
  const allUnits = pieces.every((p) => p.h === 1 && p.w === 1);
  const totalPieces = pieces.reduce((a, p) => a + p.count, 0);
  tr.push(
    `All ${m * n} unit squares: ${vCuts} + ${hCuts} = ${total} cuts`,
    {
      kind: 'numbers',
      label: 'Cuts',
      items: [
        { value: vCuts, label: `vertical cuts ⌈log₂ ${n}⌉ = ${ceilLog2(n)}` },
        { value: hCuts, label: `horizontal cuts ⌈log₂ ${m}⌉ = ${ceilLog2(m)}` },
        { value: total, label: 'total cuts', tone: 'acid' },
      ],
      stats: [
        { label: 'Board', value: `${m} × ${n}` },
        { label: 'Pieces', value: `${totalPieces} unit squares` },
        { label: 'Cuts formula', value: `${formula}` },
        { label: 'Simulation = formula', value: total === formula ? 'yes' : 'no' },
      ],
      note: `Minimum = ⌈log₂ n⌉ + ⌈log₂ m⌉ = ${ceilLog2(n)} + ${ceilLog2(m)} = ${formula}.`,
    },
    `Every piece is now 1 × 1. Total cuts: ${vCuts} vertical + ${hCuts} horizontal = ${total}, matching ⌈log₂ ${n}⌉ + ⌈log₂ ${m}⌉ = ${formula}.`,
    true,
  );

  return bookResult(tr, {
    answer: `${total} cuts (${ceilLog2(n)} vertical + ${ceilLog2(m)} horizontal)`,
    answerLabel: 'Minimum cuts with stacking',
    summary: `With stacking, each round can double the number of layers cut simultaneously. Splitting the width n takes ⌈log₂ n⌉ = ${ceilLog2(n)} vertical cuts and splitting the height m takes ⌈log₂ m⌉ = ${ceilLog2(m)} horizontal cuts, for a minimum of ${formula} cuts.`,
    checks: [
      check('Every piece is a 1 × 1 square', `${totalPieces} unit pieces`, allUnits && totalPieces === m * n),
      check('Area is conserved', `${pieces.reduce((a, p) => a + p.count * p.h * p.w, 0)} = ${m * n}`, pieces.reduce((a, p) => a + p.count * p.h * p.w, 0) === m * n),
      check('Simulated cuts = ⌈log₂ n⌉ + ⌈log₂ m⌉', `${total} = ${formula}`, total === formula),
      check('Vertical cuts = ⌈log₂ n⌉', `${vCuts} = ${ceilLog2(n)}`, vCuts === ceilLog2(n)),
      check('Horizontal cuts = ⌈log₂ m⌉', `${hCuts} = ${ceilLog2(m)}`, hCuts === ceilLog2(m)),
    ],
    metrics: [
      { label: 'Board', value: `${m} × ${n}` },
      { label: 'Unit squares', value: m * n },
      { label: 'Vertical cuts', value: vCuts },
      { label: 'Horizontal cuts', value: hCuts },
      { label: 'Minimum total cuts', value: total },
    ],
    explanation: [
      'Lower bound: after k cuts, any single piece of the original board can have been divided into at most 2^k pieces (each cut passes through a piece at most once). Reaching mn pieces would suggest k ≥ ⌈log₂(mn)⌉, but the stronger two-direction bound is ⌈log₂ n⌉ + ⌈log₂ m⌉: a cut is either vertical or horizontal, and to obtain n columns in every row you need at least ⌈log₂ n⌉ vertical cuts (k vertical cuts can create at most 2^k column positions), while ⌈log₂ m⌉ horizontal cuts are needed for the m rows.',
      'The two-phase algorithm meets the bound exactly. Vertical phase: in every round stack all pieces wider than 1 and cut the stack at the middle, turning width w into ⌊w/2⌋ and ⌈w/2⌉. The maximum width follows n → ⌈n/2⌉ → … → 1, which takes exactly ⌈log₂ n⌉ rounds.',
      'Horizontal phase: every piece is now a width-1 strip of height m. Stack the strips taller than 1 and cut at the middle each round; after ⌈log₂ m⌉ rounds every strip is a 1 × 1 square.',
      'Why stacking at the middle is legitimate: after each vertical round all widths differ by at most one, so all pieces can be aligned by their centres and one straight cut halves every one of them. The same holds for heights in the horizontal phase.',
      `For a ${m} × ${n} board: ⌈log₂ ${n}⌉ = ${ceilLog2(n)} vertical cuts and ⌈log₂ ${m}⌉ = ${ceilLog2(m)} horizontal cuts, total ${formula}. The simulation produced ${vCuts} + ${hCuts} = ${total}.`,
      'Complexity: O(⌈log₂ n⌉ + ⌈log₂ m⌉) cuts; the number of pieces doubles each round, so the simulation keeps a compressed list of piece sizes.',
    ],
    javaOutput: [
      `  Board ${m} x ${n}`,
      `  Cuts: ${cutLog.join(' ')}`,
      `  Vertical cuts: ${vCuts} (ceil(log2(${n})) = ${ceilLog2(n)})`,
      `  Horizontal cuts: ${hCuts} (ceil(log2(${m})) = ${ceilLog2(m)})`,
      `  Total minimum cuts: ${formula}`,
    ].join('\n'),
  });
}

export const p54: PuzzleLogic<P54Draft, P54Input> = {
  defaultDraft: { rows: 5, cols: 7 },
  presets: [
    { label: 'Default (5 × 7 → 6 cuts)', draft: { rows: 5, cols: 7 } },
    { label: 'Both powers of two (4 × 8 → 5 cuts)', draft: { rows: 4, cols: 8 } },
    { label: 'Square board (3 × 3 → 4 cuts)', draft: { rows: 3, cols: 3 } },
    { label: 'Strip (1 × 9 → 4 cuts)', draft: { rows: 1, cols: 9 } },
    { label: 'No cuts needed (1 × 1)', draft: { rows: 1, cols: 1 } },
  ],
  parse,
  solve,
};
