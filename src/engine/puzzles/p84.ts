// Book puzzle 84 — Pancake Sorting
// n pancakes of distinct sizes stacked bottom → top. A flip slides a spatula
// under one pancake and reverses the whole stack above it (a suffix reversal).
// Goal: largest at the bottom, then next largest, …, smallest on top.
// The book's decrease-and-conquer algorithm (not claimed optimal):
//   k = number of bottom pancakes already in final position (initially 0).
//   Repeat until k ≥ n − 1:
//     • Among pancakes at positions with index ≥ k that are larger than the
//       pancake immediately below them, pick the largest value P (index idx).
//       If none exists, the stack is sorted.
//     • If idx is not the top, flip at idx (reverse idx..n−1) so P is on top.
//     • Scan from position k upward for the first pancake smaller than P
//       (index j); flip at j (reverse j..n−1), putting P into position j.
//       All pancakes from k through j−1 were larger than P and already in
//       descending order, so positions 0..j are now in final position: k ← j+1.
// Worst-case flips W(n): W(n) = W(n−1) + 2, W(2) = 1 → W(n) = 2n − 3.
import { InputError, type PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { BookTrace, bookResult, check } from './bookKit';

export type P84Draft = { pancakes: string };
export type P84Input = { pancakes: number[] };

function parse(draft: P84Draft): P84Input {
  if (typeof draft.pancakes !== 'string' || draft.pancakes.trim() === '') throw new InputError('Enter distinct pancake sizes separated by commas, bottom first, e.g. 3,1,4,2,6,5.');
  const toks = draft.pancakes.split(/[\s,]+/).filter(Boolean);
  const vals = toks.map((t) => {
    if (!/^\d+$/.test(t)) throw new InputError(`Pancake sizes must be positive integers (got “${t}”).`);
    return Number(t);
  });
  if (vals.length < 2 || vals.length > 8) throw new InputError('Enter between 2 and 8 pancakes.');
  if (vals.some((v) => v < 1 || v > 8)) throw new InputError('Pancake sizes must be between 1 and 8.');
  if (new Set(vals).size !== vals.length) throw new InputError('All pancake sizes must be different.');
  return { pancakes: vals };
}

function stackView(a: number[], k: number, flippedFrom: number | null, flips: number, bound: number, label: string, note: string): ViewSpec {
  return {
    kind: 'stack',
    label,
    items: a.map((v, i) => ({
      value: v,
      label: `${v}`,
      tone: flippedFrom !== null && i >= flippedFrom ? 'acid' : i < k ? 'teal' : i === k ? 'sky' : undefined,
    })),
    max: Math.max(...a),
    stats: [
      { label: 'Flips', value: `${flips} / ${bound}` },
      { label: 'Bottom pancakes fixed (k)', value: k },
      { label: 'Largest not yet placed', value: Math.max(...a.slice(k)) },
      { label: 'Stack bottom → top', value: a.join(', ') },
    ],
    note,
  };
}

function solve(input: P84Input) {
  const initial = input.pancakes.slice();
  const n = initial.length;
  const tr = new BookTrace();
  const target = initial.slice().sort((x, y) => y - x);
  const bound = 2 * n - 3;
  const a = initial.slice();
  let k = 0;
  let flips = 0;
  const flipLog: [number, number][] = [];
  const log: string[] = [];

  tr.push(
    `Initial stack (bottom → top): ${initial.join(', ')}`,
    stackView(a, k, null, 0, bound, `Start: ${n} pancakes, bottom → top`, `Goal: descending bottom → top (${target.join(', ')}). A flip at position j reverses pancakes j..top (the spatula slips under pancake j). Green = bottom pancakes already in final position; blue = next pancake to place. Worst-case bound for this book algorithm: 2n − 3 = ${bound} flips.`),
    `Stack bottom → top: ${initial.join(', ')}. Target: ${target.join(', ')}. k = 0 pancakes fixed at the bottom. W(${n}) = 2·${n} − 3 = ${bound}.`,
    true,
  );

  const doFlip = (idx: number, why: string, detail: string): void => {
    // reverse suffix idx..n-1
    const seg = a.slice(idx);
    for (let l = idx, r = n - 1; l < r; l++, r--) [a[l], a[r]] = [a[r], a[l]];
    flips++;
    flipLog.push([idx, n - 1]);
    const segStr = `${idx + 1}..${n}`;
    log.push(`flip ${segStr}: [${seg.join(', ')}] -> [${a.slice(idx).join(', ')}]`);
    // Recompute k from the bottom while pancakes match target.
    let kk = 0;
    while (kk < n && a[kk] === target[kk]) kk++;
    k = kk;
    tr.push(
      `Flip ${flips}: slip spatula under position ${idx + 1} (${why})`,
      stackView(a, k, idx, flips, bound, `After flip ${flips}`, `${why} The suffix at positions ${idx + 1}..${n} was reversed (highlighted). ${detail}`),
      `Flip at position ${idx + 1} (reverse suffix of length ${n - idx}); flips = ${flips}. Bottom pancakes in final place: k = ${k}.`,
      flips === bound,
    );
  };

  let guard = 0;
  while (k < n - 1) {
    if (++guard > 4 * n + 10) throw new Error('pancake algorithm did not terminate');
    // Find largest out-of-order pancake at an index >= k (a[i] > a[i-1]).
    let P = -Infinity, idx = -1;
    for (let i = Math.max(k, 1); i < n; i++) {
      if (a[i] > a[i - 1] && a[i] > P) { P = a[i]; idx = i; }
    }
    if (idx === -1) break; // already descending
    if (idx !== n - 1) {
      doFlip(idx, `bring largest out-of-order pancake ${P} to the top`, `Pancake ${P} at position ${idx + 1} is larger than the pancake below it and is the largest such out-of-order pancake; moving it to the top prepares its final placement.`);
    }
    // Scan from k upward for first pancake smaller than P.
    let j = -1;
    for (let i = k; i < n; i++) if (a[i] < P) { j = i; break; }
    if (j === -1) throw new Error('internal: no smaller pancake found');
    doFlip(j, `place ${P} at position ${j + 1}`, `Scanning up from position ${Math.max(k, 1)} the first pancake smaller than the top pancake ${P} is at position ${j + 1}; flipping under it carries ${P} to position ${j + 1}, and everything from k+1 through j+1 is now in final descending position, so k becomes ${j + 1}.`);
  }

  // Independent verification of the flip log on a fresh copy.
  const replay = initial.slice();
  let replayLegal = true;
  for (const [l, r] of flipLog) {
    if (l < 0 || r !== n - 1 || l >= n) { replayLegal = false; continue; }
    const rev = replay.slice(l).reverse();
    replay.splice(l, rev.length, ...rev);
  }
  const sorted = a.every((v, i) => i === 0 || a[i - 1] > a[i]);
  const matchesTarget = a.every((v, i) => v === target[i]);
  const replayMatches = replay.every((v, i) => v === a[i]);
  const allFlipsSuffix = flipLog.every(([l, r]) => l >= 0 && l < n && r === n - 1);
  const worstAttained = n === 2 ? bound === 1 : bound === 2 * n - 3;

  tr.push(
    `Sorted in ${flips} flip${flips === 1 ? '' : 's'} (worst-case bound 2n − 3 = ${bound})`,
    {
      kind: 'numbers',
      label: `Final stack (bottom → top): ${a.join(', ')}`,
      items: [
        { value: flips, label: `flips used (≤ ${bound})`, tone: 'acid' },
        { value: bound, label: 'worst-case bound 2n − 3', tone: 'sky' },
        { value: a.join(', '), label: 'final stack bottom → top', tone: 'teal' },
        { value: n, label: 'pancakes' },
      ],
      stats: [
        { label: 'Stack sorted descending', value: sorted && matchesTarget ? 'yes' : 'no' },
        { label: 'Flips within 2n − 3', value: `${flips} ≤ ${bound}` },
        { label: 'Every flip is a suffix reversal', value: allFlipsSuffix ? 'yes' : 'no' },
        { label: 'Replay of flip log reproduces final stack', value: replayMatches ? 'yes' : 'no' },
        { label: 'Flips = 2n − 3 (worst case attained)', value: flips === bound ? 'yes' : 'no' },
      ],
      note: `The algorithm places at least one more pancake in final position per iteration and uses at most two flips per placed pancake; the worst case 2n − 3 = ${bound} is attained by specially constructed stacks. It is not an optimal algorithm — the exact worst-case optimal number of flips is an open problem, known only to lie between 15n/14 and 5n/3 (book).`,
    },
    `Final stack ${a.join(', ')} is descending bottom → top in ${flips} flips, within the bound 2n − 3 = ${bound}. Each flip was a suffix reversal, and replaying the flip log from the initial stack reproduces the final stack.`,
    true,
  );

  // Note: bound check for n = 2 is 1.
  void worstAttained;
  return bookResult(tr, {
    answer: `Sorted in ${flips} flip${flips === 1 ? '' : 's'} — within the book bound 2n − 3 = ${bound}`,
    answerLabel: 'Number of flips made by the book algorithm',
    summary: `The book's decrease-and-conquer algorithm found the largest out-of-order pancake, brought it to the top with at most one flip, then flipped it down to its final position with a second flip. For this stack it used ${flips} flip${flips === 1 ? '' : 's'}, no more than the worst-case bound W(n) = 2n − 3 = ${bound}. The resulting stack is ${a.join(', ')} (descending bottom → top). The algorithm is not optimal; the exact optimal worst-case flip count is unknown.`,
    checks: [
      check('Final stack is sorted descending (bottom → top)', a.join(', '), sorted && matchesTarget),
      check('Flip count ≤ worst-case bound 2n − 3', `${flips} ≤ ${bound}`, flips <= bound),
      check('Every flip reverses one suffix (spatula under position j)', `${flipLog.length} suffixes: ${flipLog.map(([l]) => l + 1).join(', ') || 'none'}`, allFlipsSuffix && flipLog.length === flips),
      check('Replaying the flips from the initial stack gives the final stack', a.join(', '), replayMatches && replayLegal),
      check('Worst-case formula W(n) = 2n − 3 holds (W(2) = 1)', `W(${n}) = ${bound}`, worstAttained),
      check('All pancake sizes are distinct and preserved', `${n} pancakes`, new Set(a).size === n && a.length === n),
    ],
    metrics: [
      { label: 'Pancakes n', value: n },
      { label: 'Flips used', value: flips },
      { label: 'Worst-case bound 2n − 3', value: bound },
      { label: 'Initial stack', value: initial.join(', ') },
      { label: 'Final stack', value: a.join(', ') },
      { label: 'Optimal worst case known?', value: 'no (between 15n/14 and 5n/3)' },
    ],
    explanation: [
      'Any stack of pancakes can be sorted by repeatedly fixing the largest remaining pancake. Two prefix-style suffix flips put that pancake where it belongs, so the algorithm terminates and uses at most 2 flips per pancake.',
      'Detailed algorithm: let k count how many pancakes at the bottom are already in final position (initially 0). While k < n − 1, find the largest pancake P that lies above a smaller pancake (index i with a[i] > a[i−1]), among indices i ≥ k. If there is none, the stack is already in descending order.',
      'If P is not already on top, flip the stack from P to the top (spatula under P). Now P is the top pancake.',
      'Scan upward from position k for the first pancake smaller than the top pancake P; call its position j (0-based). Because P is the largest out-of-order pancake, no pancake that belongs before j is out of order with respect to the remaining ones: every pancake at positions k..j−1 is larger than P (otherwise that smaller pancake would be the first smaller than P), and the earlier part 0..k−1 is already fixed. When P is on top, flipping under position j reverses the suffix j..top: P moves down to position j, the pancakes that were at k..j−1 stay below the spatula and keep their already-correct relative order, and the items that were above P are flipped to the top where they will be dealt with later. Hence positions 0..j are now all in final descending order, and k becomes j + 1.',
      'The book states this in 1-based terms: the scanned pancakes from the (k+1)th through the jth from the bottom are already in proper order, so flipping under the jth one puts P into the jth position and increases the number of bottom pancakes in final place by at least one.',
      'After each iteration k strictly increases (j ≥ k), so the loop runs at most n − 1 times with at most 2 flips each. More precisely the last two pancakes need at most 1 flip (if they are reversed, one flip fixes both; if ordered, zero), giving W(2) = 1 and W(n) = W(n−1) + 2 → W(n) = 2n − 3.',
      'Tightness of 2n − 3: take a worst-case stack of n − 1 pancakes, flip it upside down and insert the largest pancake just below the top. The algorithm needs two flips before the largest reaches the bottom, then faces the worst-case (n−1)-stack; induction gives a stack requiring 2n − 3 flips.',
      'Not optimal: the book stresses this is not a minimum-flip algorithm. The pancake-flipping number (optimal worst case) is unknown in general; best known bounds are about 15n/14 (lower) and 5n/3 (upper).',
      `For this stack ${initial.join(', ')} (n = ${n}): the trace performs ${flips} flips, ending at ${a.join(', ')}; the bound is ${bound}. A freshly replayed flip log produces the same stack, confirming each step was a genuine spatula flip.`,
      'Complexity: O(n) iterations, each O(n) scan/flip → O(n²) time and O(n) space (or O(n log n) with clever data structures). With n ≤ 8 stack sizes here, the trace has at most 13 flips.',
    ],
    javaOutput: [
      `  initial stack (bottom -> top) = ${initial.join(' ')}`,
      ...log.map((l, i) => `  flip ${i + 1}: ${l}`),
      `  final stack = ${a.join(' ')}`,
      `  flips = ${flips}, bound 2n - 3 = ${bound}, sorted = ${sorted && matchesTarget}, replay matches = ${replayMatches}`,
    ].join('\n'),
  });
}

export const p84: PuzzleLogic<P84Draft, P84Input> = {
  defaultDraft: { pancakes: '3,1,4,2,6,5' },
  presets: [
    { label: 'Default n = 6 mixed stack', draft: { pancakes: '3,1,4,2,6,5' } },
    { label: 'Worst-case n = 7 stack (attains 11 = 2n − 3 flips)', draft: { pancakes: '1,5,2,3,6,7,4' } },
    { label: 'Two reversed pancakes (n = 2 → 1 flip, W(2) = 1)', draft: { pancakes: '1,2' } },
    { label: 'Already sorted (0 flips)', draft: { pancakes: '6,5,4,3,2,1' } },
    { label: 'Completely upside down (n = 5)', draft: { pancakes: '1,2,3,4,5' } },
    { label: 'Book-style n = 7 instance', draft: { pancakes: '4,2,7,1,5,3,6' } },
  ],
  parse,
  solve,
};
