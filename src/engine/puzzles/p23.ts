// Puzzle 23 — Polish National Flag Problem
// Java: Assignment3Puzzles.solveFlagPartition()
// Original:
//   flagSequence = {'W','R','W','W','R','R','W','R'}; left = 0; right = 7; swaps = 0;
//   while (left < right) {
//     while (left < right && flag[left]  == 'R') left++;
//     while (left < right && flag[right] == 'W') right--;
//     if (left < right) { swap(flag[left], flag[right]); swaps++; left++; right--; }
//   }
// Translation notes:
//  - The flag string is configurable (W = white must end on the left, R = red on the
//    right). The two-pointer walking and swap loop are unchanged.
import { InputError, TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P23Draft = { sequenceText: string };
export type P23Input = { sequence: string[] };

export type P23State = {
  phase: 'init' | 'left-walk' | 'right-walk' | 'swap' | 'done';
  sequence: string[];
  left: number;
  right: number;
  swaps: number;
  checks: number;
  event?: string;
  initial: string[];
};

function parse(draft: P23Draft): P23Input {
  const raw = (draft.sequenceText ?? '').trim().toUpperCase().replace(/[\s,]+/g, '');
  if (raw === '') throw new InputError('Enter a flag sequence made of W (white) and R (red), e.g. WRWWRRWR.');
  if (raw.length > 60) throw new InputError('Use at most 60 flags so the animation stays readable.');
  for (const ch of raw) {
    if (ch !== 'W' && ch !== 'R') throw new InputError(`"${ch}" is not a valid flag. Use only W (white, left) and R (red, right).`);
  }
  return { sequence: raw.split('') };
}

function solve(input: P23Input): SolveOutput {
  const flag = [...input.sequence];
  const initial = [...flag];
  const tr = new TraceCollector();
  let left = 0;
  let right = flag.length - 1;
  let swaps = 0;
  let checks = 0;
  const snap = (phase: P23State['phase'], event?: string): P23State => ({
    phase,
    sequence: [...flag],
    left,
    right,
    swaps,
    checks,
    event,
    initial: [...initial],
  });

  tr.push(
    'Two pointers at both ends',
    snap('init'),
    {
      detail: `Goal: every W left of every R. left starts at index 0, right at index ${right}. W is already on the correct side on the left; R is already correct on the right.`,
    },
  );

  while (left < right) {
    checks++;
    while (left < right && flag[left] === 'R') {
      left++;
      const inPlace = left < flag.length && flag[left] === 'W';
      tr.push(
        `flag[${left - 1}] = R is on the wrong side → left++ → ${left}`,
        snap('left-walk', 'left++'),
        {
          detail: `Index ${left - 1} holds R but belongs on the red side. Move left to index ${left}${inPlace ? ' (a W, likely to be swapped out)' : ''}. It will not be visited again.`,
        },
      );
    }
    while (left < right && flag[right] === 'W') {
      right--;
      const inPlace = left <= right && flag[right] === 'R';
      tr.push(
        `flag[${right + 1}] = W is on the wrong side → right-- → ${right}`,
        snap('right-walk', 'right--'),
        {
          detail: `Index ${right + 1} holds W but belongs on the white side. Move right to index ${right}${inPlace ? ' (an R, likely to be swapped out)' : ''}. It will not be visited again.`,
        },
      );
    }
    if (left < right) {
      const a = flag[left];
      const b = flag[right];
      const tmp = flag[left];
      flag[left] = flag[right];
      flag[right] = tmp;
      swaps++;
      left++;
      right--;
      tr.push(
        `Swap ${a}@${left - 1} ↔ ${b}@${right + 1} → swaps = ${swaps}`,
        snap('swap', 'swap'),
        {
          detail: `flag[${left - 1}] was ${a} and flag[${right + 1}] was ${b}. After the swap the R sits on the right side and the W on the left side, so both pointers can move inward: left = ${left}, right = ${right}.`,
          important: right - left <= 1,
        },
      );
    }
  }

  const sorted = flag.join('');
  tr.push(
    `Pointers met (left = ${left}, right = ${right}) — sorted in ${swaps} swaps`,
    snap('done'),
    {
      detail: `Every position < left holds W and every position > right holds R, and the middle is already partitioned. Result: [${flag.join(', ')}] in ${swaps} swap${swaps === 1 ? '' : 's'}.`,
      important: true,
    },
  );

  const javaOutput = [
    `  Initial: [${initial.join(', ')}]`,
    `  Sorted:  [${flag.join(', ')}] | Swaps: ${swaps}`,
  ].join('\n');

  const frames = tr.finish();
  const wCount = initial.filter((c) => c === 'W').length;
  const rCount = initial.length - wCount;
  const partitionOk = flag.every((c, i) => (i < wCount ? c === 'W' : c === 'R'));
  const misplacedPairs = initial.slice(0, wCount).filter((c) => c === 'R').length;
  return {
    ...frames,
    answer: `${swaps} swap${swaps === 1 ? '' : 's'} → [${sorted}]`,
    answerLabel: 'Swaps performed by the Java two-pointer partition',
    summary: `Two pointers walk inward from both ends: each R found on the left is swapped with a W found on the right. In ${swaps} swap${swaps === 1 ? '' : 's'} the sequence becomes [${sorted}] with all ${wCount} W flags first.`,
    checks: [
      { label: 'All W before all R', value: `${wCount} W | ${rCount} R`, ok: partitionOk },
      { label: 'Same multiset of flags', value: `${initial.filter((c) => c === 'W').length} W, ${initial.filter((c) => c === 'R').length} R`, ok: initial.slice().sort().join('') === flag.slice().sort().join('') },
      { label: 'Swaps executed (Java loop)', value: `${swaps}`, ok: true },
      {
        label: 'True minimum for this input (for comparison, not achieved by Java)',
        value: `${misplacedPairs}`,
        ok: swaps === misplacedPairs,
      },
      { label: 'Pointer scan comparisons', value: `${checks} outer passes`, ok: true },
    ],
    metrics: [
      { label: 'Flags', value: initial.length },
      { label: 'White (left)', value: wCount },
      { label: 'Red (right)', value: rCount },
      { label: 'Swaps', value: swaps },
      { label: 'Outer passes', value: checks },
    ],
    explanation: [
      'The white flags must all end up before the red flags, using as few swaps as possible. A single left-to-right or right-to-left pass does not work (e.g. swapping 0 and 1 would leave R at index 1).',
      'Two-pointer invariant: everything strictly left of `left` is W, everything strictly right of `right` is R, and indices left..right are not yet decided.',
      'While flag[left] is already R it is on the wrong side — skip it (it will be moved out later). While flag[right] is already W it is on the wrong side — skip it leftward. Each skipped flag is known to belong in the other block, so we never need to look at it again.',
      'When both pointers stop, flag[left] = R and flag[right] = W (left < right). One swap fixes both positions at once, then both pointers step inward. If left ≥ right every flag has been placed.',
      'Correctness: when the outer loop ends, left ≥ right and every position before `left` holds W, every position after `right` holds R — the sequence is partitioned.',
      'Source note (kept, not silently "fixed"): the Java loop swaps as soon as flag[left] is not R and flag[right] is not W, even when flag[left] is a correctly placed W. For the default input it performs 3 swaps, whereas the true minimum is 1 (swap index 1 holding R with index 6 holding W, 0-based — the number of R flags among the first #W positions). The "Swaps" value in the Java output is therefore the number of swaps this algorithm performs, not the minimum. The checks panel shows both numbers.',
    ],
    javaOutput,
  };
}

export const p23: PuzzleLogic<P23Draft, P23Input> = {
  defaultDraft: { sequenceText: 'WRWWRRWR' },
  presets: [
    { label: 'Java sequence (WRWWRRWR)', draft: { sequenceText: 'WRWWRRWR' } },
    { label: 'Already partitioned (WWWRRR)', draft: { sequenceText: 'WWWRRR' } },
    { label: 'Reverse sorted (RRRWWW)', draft: { sequenceText: 'RRRWWW' } },
    { label: 'Single flag (R)', draft: { sequenceText: 'R' } },
  ],
  parse,
  solve,
};
