// Book puzzle 66 — Remaining Number
// The integers 1..50 are on a board (1..n here with n = 50; target 1..49 odd).
// An operation erases two numbers a, b and writes |a - b|. After 49 operations
// one number remains; the goal is to finish with a prescribed odd target t.
// Key parity invariant: a + b is replaced by |a - b|, so the total sum changes
// by 2·min(a,b) and keeps its parity. 1 + … + 50 = 1275 is odd, so the final
// number must be odd — every odd t in 1..49 is achievable by the book's method:
//   1. pair 1 with t+1, writing t (new token);
//   2. pair the remaining numbers consecutively: they differ by 1, giving 24 ones;
//   3. pair the ones down to zeros (12 zeros), combine the zeros to one zero
//      (11 operations), then pair t with 0 to finish with t.
import type { PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P66Draft = { target: number };
export type P66Input = { target: number };

const N = 50;

type Tok = { id: string; value: number; tone?: 'acid' | 'sky' | 'amber' | 'muted' };

function parse(draft: P66Draft): P66Input {
  return { target: reqInt(draft.target, 'target number', 1, N - 1) };
}

function boardView(tokens: Tok[], ops: number, target: number, note: string): ViewSpec {
  const sorted = [...tokens].sort((a, b) => a.value - b.value || (a.id === 'new' ? -1 : 0));
  return {
    kind: 'tokens',
    label: `Board · ${sorted.length} number${sorted.length === 1 ? '' : 's'}`,
    items: sorted.map((t) => ({ text: t.value, tone: t.tone ?? 'muted', sub: t.id === 'new' ? 'target' : undefined })),
    columns: sorted.length > 20 ? 12 : sorted.length > 8 ? 8 : 4,
    stats: [
      { label: 'Operations', value: `${ops} / ${N - 1}` },
      { label: 'Numbers on board', value: sorted.length },
      { label: 'Target', value: target },
      { label: 'Sum parity', value: sorted.reduce((a, t) => a + t.value, 0) % 2 === 1 ? 'odd (fixed)' : 'even (fixed)' },
    ],
    note,
  };
}

function solve(input: P66Input) {
  const target = input.target;
  const tr = new BookTrace();
  let ops = 0;

  const makeInitial = (): Tok[] => Array.from({ length: N }, (_, i) => ({ id: `n${i + 1}`, value: i + 1, tone: (i + 1 === 1 || i + 1 === target + 1 ? 'amber' : 'muted') as Tok['tone'] }));
  const initial = makeInitial();
  let tokens: Tok[] = initial;

  tr.push(
    'Numbers 1..50 on the board',
    boardView(
      tokens,
      0,
      target,
      `Each operation erases two numbers a and b and writes |a − b|. The total sum is 1 + 2 + … + 50 = ${(N * (N + 1)) / 2} (odd); an operation replaces a + b by |a − b|, changing the sum by −2·min(a, b), so the parity of the sum never changes.`,
    ),
    `The board starts with 1..50; the sum is 1275, which is odd. Every operation lowers the number of entries by 1, so exactly 49 operations are made, and the final entry must be odd. Goal: end with ${target}.`,
    true,
  );

  if (target % 2 === 0) {
    tr.push(
      `Impossible: target ${target} is even`,
      {
        kind: 'numbers',
        label: 'Parity obstruction',
        items: [
          { value: 1275, label: 'initial sum (odd)' },
          { value: target, label: 'requested final number (even)', tone: 'amber' },
          { value: 'odd', label: 'parity of every reachable final number' },
        ],
        stats: [
          { label: 'Target', value: target },
          { label: 'Initial sum parity', value: 'odd' },
          { label: 'Target parity', value: 'even' },
          { label: 'Achievable', value: 'no' },
        ],
        note: 'An operation replaces a + b by |a − b|, so the sum drops by 2·min(a, b) — always an even amount. Starting from the odd sum 1275, the total (and therefore the final single number) is odd forever.',
      },
      `A single remaining number equals the total sum at the end, which has the same parity as the initial sum 1275: odd. So ${target}, being even, can never remain.`,
      true,
    );
    return bookResult(tr, {
      answer: `Impossible: ${target} is even (the final number must be odd)`,
      answerLabel: 'Remaining number',
      summary: `The sum 1 + 2 + … + 50 = 1275 is odd, and each operation replaces a + b by |a − b|, decreasing the sum by the even number 2·min(a, b). The parity of the sum is invariant, so the final remaining number is always odd. Even target ${target} is impossible.`,
      checks: [
        check('Initial sum 1 + … + 50 = 1275 is odd', '1275', (N * (N + 1)) / 2 === 1275 && ((N * (N + 1)) / 2) % 2 === 1),
        check('Each operation changes the sum by an even amount 2·min(a,b)', `sample pairs: ${[[1, 2], [7, 10], [13, 13], [50, 49], [N - 1, 1]].map(([a, b]) => `|${a}−${b}|−(${a}+${b})=${-2 * Math.min(a, b)}`).join('; ')}`, [[1, 2], [7, 10], [13, 13], [50, 49], [N - 1, 1]].every(([a, b]) => Math.abs(a - b) - (a + b) === -2 * Math.min(a, b) && (Math.abs(a - b) - (a + b)) % 2 === 0)),
        check('Requested target is even → unreachable', `${target} mod 2 = ${target % 2}`, target % 2 === 0),
      ],
      metrics: [
        { label: 'Target', value: target },
        { label: 'Initial sum', value: 1275 },
        { label: 'Sum parity', value: 'odd' },
        { label: 'Reachable parity', value: 'odd only' },
      ],
      explanation: [
        'Associate a potential with the board: the sum S of all numbers currently written.',
        'An operation on a and b removes them and inserts |a − b|. The change in S is |a − b| − (a + b) = −2·min(a, b), an even integer. Hence S mod 2 is invariant.',
        'Initially S = 1 + 2 + … + 50 = 50·51/2 = 1275, which is odd. At the end there is one number left, and it equals S at that moment — still odd.',
        'Therefore no even number can ever be the final remaining number. The book asks for 37 (odd); the app accepts any target 1..49 and reports the parity obstruction for even targets.',
        'Parity alone is the complete answer here: every odd target t in 1..49 is achievable by the explicit construction shown in the trace, so this impossibility is sharp.',
      ],
      javaOutput: [
        `  target = ${target}`,
        `  initial sum = 1275 (odd), parity is invariant`,
        `  impossible: the final number is always odd`,
      ].join('\n'),
    });
  }

  let allLegal = true;
  const applyPair = (a: Tok, b: Tok, title: string, detail: (val: number) => string, important = false) => {
    const val = Math.abs(a.value - b.value);
    if (Math.min(a.value, b.value) < 0) allLegal = false;
    tokens = tokens.filter((t) => t.id !== a.id && t.id !== b.id);
    const created: Tok = { id: `r${ops}`, value: val };
    tokens.push(created);
    ops++;
    const note = `${a.value} and ${b.value} are erased; |${a.value} − ${b.value}| = ${val} is written.`;
    tr.push(title, boardView(tokens, ops, target, note), detail(val), important);
    return created;
  };

  // Step 1: pair 1 and target+1 -> target.
  const one = tokens.find((t) => t.value === 1)!;
  const partner = tokens.find((t) => t.value === target + 1)!;
  const targetTok = applyPair(
    one,
    partner,
    `Operation 1: erase 1 and ${target + 1}, write ${target}`,
    (v) => `First operation: |1 − ${target + 1}| = ${target}. This creates the target value early; the rest of the board will be reduced to 0 so the last operation is ${target} − 0 = ${target}.`,
  );
  targetTok.tone = 'acid';

  // Step 2: pair the remaining numbers consecutively. They are 2..target and target+2..50, each run of even length.
  const pairRuns = (): [Tok, Tok][] => {
    const rest = tokens.filter((t) => t.id !== targetTok.id).sort((a, b) => a.value - b.value);
    const pairs: [Tok, Tok][] = [];
    for (let i = 0; i + 1 < rest.length; i += 2) pairs.push([rest[i], rest[i + 1]]);
    return pairs;
  };
  let r = 0;
  for (const [a, b] of pairRuns()) {
    r++;
    const t = applyPair(a, b, `Pair consecutive numbers: ${a.value} − ${b.value} = ${b.value - a.value}`, () => `The remaining numbers split into two runs of even length (2..${target} and ${target + 2}..50). Consecutive numbers differ by 1, so each pair writes a 1. 24 pairs → 24 ones.`);
    t.tone = 'sky';
  }

  // Step 3: pair the 24 ones into 12 zeros. (Keep the freshly created target aside: when target = 1 it is also a 1.)
  let ones = tokens.filter((t) => t.value === 1 && t.id !== targetTok.id);
  let onesOnes = 0;
  while (ones.length >= 2) {
    const t = applyPair(ones[0], ones[1], `Pair ones: 1 − 1 = 0`, () => `Every pair of ones becomes a 0. ${ones.length} ones → ${ones.length / 2} zeros.`);
    t.tone = 'muted';
    onesOnes++;
    ones = tokens.filter((t) => t.value === 1 && t.id !== targetTok.id);
  }

  // Step 4: combine the zeros to a single zero.
  let zeros = tokens.filter((t) => t.value === 0);
  let zeroOps = 0;
  while (zeros.length > 1) {
    const t = applyPair(zeros[0], zeros[1], `Pair zeros: 0 − 0 = 0`, () => `${zeros.length} zeros become ${zeros.length - 1} zeros. Repeating leaves a single 0.`);
    t.tone = 'muted';
    zeroOps++;
    zeros = tokens.filter((t) => t.value === 0);
  }

  // Step 5: target with the last zero.
  const lastZero = tokens.find((t) => t.value === 0 && t.id !== targetTok.id)!;
  const targetNow = tokens.find((t) => t.id === targetTok.id)!;
  targetNow.tone = 'acid';
  applyPair(
    targetNow,
    lastZero,
    `Final operation: ${target} − 0 = ${target}`,
    (v) => `Only ${target} and 0 remain. |${target} − 0| = ${v} is the last remaining number.`,
    true,
  );

  const finalTok = tokens[0];
  tr.push(
    `One number remains: ${finalTok.value}`,
    {
      kind: 'numbers',
      label: 'Remaining number',
      items: [
        { value: target, label: 'target', tone: 'acid' },
        { value: finalTok.value, label: 'final remaining number', tone: 'acid' },
        { value: ops, label: 'operations (50 → 1)', tone: 'sky' },
      ],
      stats: [
        { label: 'Target', value: target },
        { label: 'Operations', value: `${ops} / ${N - 1}` },
        { label: 'Final number', value: finalTok.value },
        { label: 'Matches target', value: finalTok.value === target ? 'yes' : 'no' },
      ],
      note: `Each operation reduces the number of board entries by exactly one: ${N} entries → ${ops} operations → 1 entry.`,
    },
    `After ${ops} operations exactly one number remains: ${finalTok.value}, which equals the target ${target}.`,
    true,
  );

  return bookResult(tr, {
    answer: `${finalTok.value} — the number left on the board`,
    answerLabel: 'Remaining number',
    summary: `Pair 1 with ${target + 1} to write ${target}; the other 48 numbers form 24 consecutive pairs, each writing 1. Pair the 24 ones into 12 zeros, merge the zeros down to one zero, then ${target} − 0 leaves ${target}. Each operation removes one entry, so 49 operations are performed and the target ${target} remains.`,
    checks: [
      check('Initial sum is odd → final number must be odd', '1275 is odd; target odd', target % 2 === 1),
      check('Exactly 49 operations (50 entries → 1)', `${ops} / ${N - 1}`, ops === N - 1),
      check('First operation is 1 and target+1 → target', `|1 − ${target + 1}| = ${target}`, partner.value === target + 1 && allLegal),
      check('24 consecutive pairs each write 1', `${r} pairs`, r === 24),
      check('24 ones → 12 zeros', `${onesOnes} operations`, onesOnes === 12),
      check('A single zero remains before the last step', `${zeroOps} zero merges`, zeroOps === 11 && lastZero.id !== targetTok.id),
      check('Final remaining number equals target', `${finalTok.value} = ${target}`, finalTok.value === target && tokens.length === 1),
    ],
    metrics: [
      { label: 'Target', value: target },
      { label: 'Operations', value: ops },
      { label: 'Final number', value: finalTok.value },
      { label: 'Initial sum', value: 1275 },
      { label: 'Reachable numbers', value: 'odd 1..49' },
    ],
    explanation: [
      'Invariant: let S be the sum of all numbers on the board. Replacing a and b by |a − b| changes S by |a − b| − (a + b) = −2·min(a, b), which is even. So S mod 2 never changes.',
      'Initially S = 1 + 2 + … + 50 = 1275 is odd. When one number remains it equals S, so it must be odd. Therefore every even target is impossible, while the book’s target 37 is not ruled out.',
      'Construction for an odd target t (1 ≤ t ≤ 49): first erase 1 and t + 1 and write |1 − (t + 1)| = t. Now the board contains t (freshly written) plus all numbers 2..50 except t + 1.',
      'Those remaining 48 numbers split into two consecutive runs: 2, 3, …, t (t − 1 numbers, an even count because t is odd) and t + 2, t + 3, …, 50 (49 − t numbers, also even). Pair adjacent numbers inside each run; every pair differs by 1 and writes a 1. This uses 48 / 2 = 24 operations and leaves 24 ones plus t.',
      'Combine ones in pairs: 24 ones → 12 zeros (12 operations). Combine zeros in pairs repeatedly: 12 → 6 → 3 → 2 → 1 zero (6 + 3 + 1 + 1 = 11 operations). Now only t and one 0 remain.',
      'Final operation: |t − 0| = t. Count the operations: 1 + 24 + 12 + 11 + 1 = 49, exactly the number needed to go from 50 entries to 1 (each operation removes one entry). So the minimum and only possible length is 49, and the target remains.',
      `For target ${target}: the trace performs ${r} consecutive-pair operations, ${onesOnes} one-pairings, ${zeroOps} zero-merges and the final ${target} − 0, for ${ops} operations total.`,
      'The algorithm is constructive and deterministic; it uses O(n) operations (n − 1 here) and O(n) space for the board.',
    ],
    javaOutput: [
      `  target = ${target}`,
      `  initial sum = 1275 (odd)`,
      `  op 1: |1 - ${target + 1}| = ${target}`,
      `  24 consecutive pairs -> 24 ones`,
      `  24 ones -> 12 zeros (12 operations)`,
      `  12 zeros -> 1 zero (11 operations)`,
      `  final: |${target} - 0| = ${target}`,
      `  operations = ${ops}, remaining number = ${finalTok.value}`,
    ].join('\n'),
  });
}

export const p66: PuzzleLogic<P66Draft, P66Input> = {
  defaultDraft: { target: 37 },
  presets: [
    { label: 'Book target (37)', draft: { target: 37 } },
    { label: 'Largest odd target (49)', draft: { target: 49 } },
    { label: 'Smallest odd target (1)', draft: { target: 1 } },
    { label: 'Boundary odd target (25)', draft: { target: 25 } },
    { label: 'Impossible even target (24)', draft: { target: 24 } },
  ],
  parse,
  solve,
};
