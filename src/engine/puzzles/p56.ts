// Book puzzle 56 — Lining Up Recruits
// The stated order minimizes the average difference (h_{i+1} - h_i), whose
// telescoping sum is (h_n - h_1)/n; Schweik's tallest-first, shortest-last
// arrangement makes that average as negative as possible, but the INTENDED
// quantity is the average |h_{i+1} - h_i|, minimized by sorting ascending or
// descending (giving (h_max - h_min)/n).
// The app simulates Schweik's order (tallest first, shortest last, the rest in
// a deterministic shuffle) and both sorted orders, and compares the sums.
import type { PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { frac, intList, rng, shuffle } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P56Draft = { heightsText: string };
export type P56Input = { heights: number[] };

function parse(draft: P56Draft): P56Input {
  const heights = intList(draft.heightsText, 'heights', { min: 100, max: 230, countMin: 3, countMax: 10 });
  return { heights };
}

function absSum(a: number[]): number {
  let s = 0;
  for (let i = 1; i < a.length; i++) s += Math.abs(a[i] - a[i - 1]);
  return s;
}

function signedSum(a: number[]): number {
  let s = 0;
  for (let i = 1; i < a.length; i++) s += a[i] - a[i - 1];
  return s;
}

function heightsView(order: number[], title: string, note: string, abs: number, signed: number, highlight?: [number, number]): ViewSpec {
  return {
    kind: 'tokens',
    label: title,
    items: order.map((h, i) => ({ text: String(h), sub: `#${i + 1}`, tone: i === 0 ? 'sky' : i === order.length - 1 ? 'amber' : 'muted' })),
    stats: [
      { label: 'Σ |Δh| (cm)', value: abs },
      { label: 'Average |Δh| (cm)', value: (abs / order.length).toFixed(2) },
      { label: 'Σ Δh = last − first', value: signed },
      { label: 'Average Δh (cm)', value: (signed / order.length).toFixed(2) },
    ],
    note,
  };
}

function solve(input: P56Input) {
  const heights = input.heights;
  const n = heights.length;
  const tr = new BookTrace();
  const mn = Math.min(...heights);
  const mx = Math.max(...heights);
  const asc = [...heights].sort((a, b) => a - b);
  const desc = [...asc].reverse();
  const sortedAbs = absSum(asc);
  const formulaAbs = mx - mn;

  // Schweik's arrangement: tallest first, shortest last, middle recruits shuffled.
  const middle = [...heights];
  middle.splice(middle.indexOf(mx), 1);
  middle.splice(middle.indexOf(mn), 1);
  const rand = rng(heights.reduce((a, b) => a * 31 + b, 7) >>> 0);
  let schweik = [mx, ...shuffle(middle, rand), mn];
  if (absSum(schweik) === sortedAbs && n > 2) {
    // Degenerate draw: fall back to the original middle order so the contrast stays visible.
    schweik = [mx, ...middle, mn];
  }
  const schweikAbs = absSum(schweik);
  const schweikSigned = signedSum(schweik);

  tr.push(
    'Recruits as they arrived',
    heightsView(heights, 'Given order (arrival order)', `Heights in cm: ${heights.join(', ')}. The desired line minimizes the average difference in height of adjacent men — intended as |h_{i+1} − h_i|.`, absSum(heights), signedSum(heights)),
    `Average adjacent difference of the stated arrangement: Σ|Δh|/n = ${absSum(heights)}/${n} ≈ ${(absSum(heights) / n).toFixed(2)} cm. Heights range from ${mn} to ${mx} cm.`,
  );

  tr.push(
    'Sorted ascending: minimum average |Δh|',
    heightsView(asc, 'Ascending height order', 'Adjacent differences are all positive and telescope: (h2 − h1) + (h3 − h2) + … + (hn − hn−1) = hmax − hmin. This is the smallest possible sum of absolute adjacent differences.', sortedAbs, signedSum(asc)),
    `Ascending: ${asc.join(' → ')}. Σ|Δh| = ${sortedAbs} = hmax − hmin = ${mx} − ${mn}; average = ${frac(sortedAbs, n)} ≈ ${(sortedAbs / n).toFixed(2)} cm. Sorting descending gives the same absolute sum.`,
    true,
  );

  tr.push(
    'Sorted descending: the same minimum',
    heightsView(desc, 'Descending height order', 'Descending order gives the same sum of absolute differences, with every step negative. The signed sum (hn − h1) is now as negative as possible — which is what Schweik actually optimized.', absSum(desc), signedSum(desc)),
    `Descending: ${desc.join(' → ')}. Σ|Δh| = ${absSum(desc)}; Σ Δh = ${signedSum(desc)} = hmin − hmax.`,
  );

  tr.push(
    'Schweik’s order: tallest first, shortest last',
    heightsView(schweik, 'Schweik’s line-up (tallest first, shortest last, rest shuffled)', 'The signed sum telescopes to h_n − h_1 = shortest − tallest, the most negative possible value. But the absolute adjacent differences bounce up and down, so the intended average is NOT minimized.', schweikAbs, schweikSigned),
    `Schweik: ${schweik.join(' → ')}. Signed sum = ${schweikSigned} (= ${mn} − ${mx}, minimal), so the average of (h_{i+1} − h_i) is ${frac(schweikSigned, n)} — as negative as it can be. Yet Σ|Δh| = ${schweikAbs} > ${sortedAbs}.`,
    true,
  );

  const intendedMin = sortedAbs;
  tr.push(
    `Intended optimum: Σ|Δh| = ${sortedAbs}, average = ${frac(sortedAbs, n)} cm`,
    {
      kind: 'numbers',
      label: 'Comparison',
      items: [
        { value: sortedAbs, label: 'sorted ascending/descending: Σ|Δh|', tone: 'acid' },
        { value: schweikAbs, label: 'Schweik: Σ|Δh|', tone: 'amber' },
        { value: schweikSigned, label: 'Schweik: Σ Δh = hmin − hmax', tone: 'sky' },
      ],
      stats: [
        { label: 'n recruits', value: n },
        { label: 'Height range hmax − hmin', value: `${mx} − ${mn} = ${mx - mn} cm` },
        { label: 'Minimum average |Δh|', value: `${frac(sortedAbs, n)} ≈ ${(sortedAbs / n).toFixed(2)} cm` },
        { label: 'Schweik average |Δh|', value: `${frac(schweikAbs, n)} ≈ ${(schweikAbs / n).toFixed(2)} cm` },
      ],
      note: `Any ordering has Σ|h_{i+1} − h_i| ≥ hmax − hmin = ${mx - mn}, because the walk must get from one extreme to the other. Sorted order attains this bound; Schweik's order attains the minimum of the SIGNED sum instead.`,
    },
    `Answer: Schweik did not execute the order as stated. The intended average, (Σ|Δh|)/n, is minimized by sorting ascending or descending, giving (${mx} − ${mn})/${n} = ${frac(sortedAbs, n)} ≈ ${(sortedAbs / n).toFixed(2)} cm. Schweik minimized (ΣΔh)/n = (hn − h1)/n = ${frac(schweikSigned, n)} ≈ ${(schweikSigned / n).toFixed(2)} cm by putting the tallest first and the shortest last.`,
    true,
  );

  return bookResult(tr, {
    answer: `No — sort ascending or descending: average |Δh| = ${frac(sortedAbs, n)} ≈ ${(sortedAbs / n).toFixed(2)} cm`,
    answerLabel: 'Did Schweik follow the stated order?',
    summary: `Schweik minimized the signed telescoping sum (hn − h1)/n by placing the tallest recruit first and the shortest last, but the stated objective is the average absolute difference. Sorting the recruits ascending or descending minimizes it at (hmax − hmin)/n = ${mx - mn}/${n} = ${frac(sortedAbs, n)} cm, while Schweik's line-up has average ${frac(schweikAbs, n)} cm here.`,
    checks: [
      check('Sorted sum of |Δh| equals hmax − hmin', `${sortedAbs} = ${mx - mn}`, sortedAbs === formulaAbs),
      check('Every ordering has Σ|Δh| ≥ hmax − hmin', `${absSum(heights)}, ${schweikAbs}, ${sortedAbs} ≥ ${formulaAbs}`, [absSum(heights), schweikAbs, sortedAbs].every((s) => s >= formulaAbs)),
      check('Schweik’s signed sum = hmin − hmax', `${schweikSigned} = ${mn - mx}`, schweikSigned === mn - mx),
      check('Schweik’s order is no better than sorted for the intended average', `${schweikAbs} ≥ ${sortedAbs}`, schweikAbs >= sortedAbs),
    ],
    metrics: [
      { label: 'Recruits n', value: n },
      { label: 'Height range', value: `${mx - mn} cm` },
      { label: 'Minimum Σ|Δh| (sorted)', value: sortedAbs },
      { label: 'Schweik Σ|Δh|', value: schweikAbs },
      { label: 'Schweik Σ Δh', value: schweikSigned },
    ],
    explanation: [
      'The stated objective: minimize the average difference in height of adjacent men, i.e. (1/n)·(|h2 − h1| + … + |hn − hn−1|). The 1/n factor does not affect which order wins, so minimize Σ|h_{i+1} − h_i|.',
      'Lower bound: the line-up must contain both the tallest (H) and the shortest (L) recruit. Walking along the line from H to L, the sum of absolute adjacent differences is at least the straight distance H − L (triangle inequality). Hence every ordering has Σ|Δh| ≥ H − L.',
      'Sorted ascending (or descending) achieves H − L exactly, because all steps point the same way and telescope. So ascending/descending order is optimal and the minimum average is (H − L)/n.',
      'Schweik’s arrangement (H first, L last, anyone in between) gives the telescoping SIGNED sum Σ(h_{i+1} − h_i) = h_n − h_1 = L − H, the smallest possible value. If the order had asked to minimize the average of the signed differences, Schweik would be right.',
      'For the intended absolute average, though, putting H and L at opposite ends forces every other recruit to be visited by a detour: the walk goes H → other heights → L and overshoots inside the interval, so Σ|Δh| > H − L whenever the line is not sorted.',
      `Here H = ${mx}, L = ${mn}: sorted gives Σ|Δh| = ${sortedAbs} and average ${frac(sortedAbs, n)} ≈ ${(sortedAbs / n).toFixed(2)} cm; Schweik's line-up gives ${schweikAbs} and average ≈ ${(schweikAbs / n).toFixed(2)} cm.`,
      'Note: the app uses a deterministic shuffle for the middle recruits, since the book only says they stand in random order; any middle order gives the same signed sum.',
    ],
    javaOutput: [
      `  recruits = [${heights.join(', ')}]`,
      `  given order: sum|dh| = ${absSum(heights)}, sum dh = ${signedSum(heights)}`,
      `  sorted ascending: sum|dh| = ${sortedAbs} (hmax - hmin = ${mx - mn}), average = ${frac(sortedAbs, n)}`,
      `  Schweik order [${schweik.join(', ')}]: sum|dh| = ${schweikAbs}, sum dh = ${schweikSigned}`,
      `  minimum average |dh| = ${frac(sortedAbs, n)} cm; Schweik did not follow the stated objective`,
    ].join('\n'),
  });
}

export const p56: PuzzleLogic<P56Draft, P56Input> = {
  defaultDraft: { heightsText: '160, 164, 168, 172, 176, 180, 190' },
  presets: [
    { label: 'Default squad (7 recruits)', draft: { heightsText: '160, 164, 168, 172, 176, 180, 190' } },
    { label: 'Book-like sample (5 recruits)', draft: { heightsText: '158, 165, 170, 178, 184' } },
    { label: 'With repeated heights', draft: { heightsText: '150, 160, 160, 175, 175, 190' } },
    { label: 'Three recruits (minimal case)', draft: { heightsText: '150, 175, 200' } },
  ],
  parse,
  solve,
};
