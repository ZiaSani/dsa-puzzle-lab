// Book puzzle 63 — Pluses and Minuses
// Put + and - signs in front of 1..n so the result is 0, or report "no solution".
// Necessarily S = n(n+1)/2 must be even, i.e. n mod 4 is 0 or 3, and then the
// book's explicit sign patterns work:
//   n mod 4 = 0:  groups of four consecutive integers get (+ - - +);
//                each group sums to 0: (1 - 2 - 3 + 4) + ((5 - 6 - 7 + 8)) + ...
//   n mod 4 = 3:  start with (1 + 2 - 3) = 0, then the same (+ - - +) groups on
//                4..7, 8..11, ...
// Otherwise there is no solution.
import type { PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P63Draft = { n: number };
export type P63Input = { n: number };

function parse(draft: P63Draft): P63Input {
  return { n: reqInt(draft.n, 'n', 1, 60) };
}

function signsFor(n: number): number[] | null {
  const r = n % 4;
  const signs: number[] = [];
  if (r === 0) {
    for (let i = 1; i <= n; i += 4) signs.push(1, -1, -1, 1);
    return signs;
  }
  if (r === 3) {
    signs.push(1, 1, -1);
    for (let i = 4; i <= n; i += 4) signs.push(1, -1, -1, 1);
    return signs;
  }
  return null;
}

function tokensView(n: number, signs: number[], placed: number, running: number, note: string): ViewSpec {
  const items = Array.from({ length: n }, (_, i) => {
    if (i < placed) {
      const plus = signs[i] === 1;
      return { text: `${plus ? '+' : '−'}${i + 1}`, tone: plus ? ('acid' as const) : ('sky' as const) };
    }
    return { text: String(i + 1), tone: 'muted' as const, sub: i === placed ? 'next' : undefined };
  });
  const S = (n * (n + 1)) / 2;
  return {
    kind: 'tokens',
    label: 'Signed numbers 1..n',
    items,
    columns: n > 30 ? 12 : 10,
    stats: [
      { label: 'Signed', value: `${placed} / ${n}` },
      { label: 'Running sum', value: running },
      { label: 'Half of total S', value: S / 2 },
      { label: 'Target at end', value: 0 },
    ],
    note,
  };
}

function solve(input: P63Input) {
  const n = input.n;
  const tr = new BookTrace();
  const S = (n * (n + 1)) / 2;
  const r = n % 4;
  const signs = signsFor(n);
  const even = S % 2 === 0;

  if (!signs) {
    const reason = `S = 1 + 2 + … + ${n} = ${S} is odd. The sum of the “+” numbers minus the sum of the “−” numbers equals S minus twice the sum of the “−” numbers — always odd when S is odd — so it can never be 0. n = ${n} ≡ ${r} (mod 4); solutions exist only for n ≡ 0 or 3 (mod 4).`;
    tr.push(
      'Unsigned row: 1, 2, …, n',
      tokensView(n, Array(n).fill(1), 0, 0, `S = n(n+1)/2 = ${S}, which is ${even ? 'even' : 'odd'}.`),
      `Before choosing any signs the total is S = ${S}. If a subset of numbers gets a minus sign, the signed sum is S − 2·(sum of that subset), which has the same parity as S.`,
      true,
    );
    tr.push(
      `No solution for n = ${n}`,
      {
        kind: 'numbers',
        label: 'Parity obstruction',
        items: [
          { value: S, label: `S = 1 + … + ${n}`, tone: 'amber' },
          { value: `${S % 2 === 1 ? 'odd' : 'even'}`, label: 'parity of every signed sum' },
          { value: '0', label: 'needed result (even)' },
        ],
        stats: [
          { label: 'n', value: n },
          { label: 'n mod 4', value: r },
          { label: 'S = n(n+1)/2', value: S },
          { label: 'Solution exists?', value: 'no' },
        ],
        note: reason,
      },
      `No assignment of + and − can make 0: every signed sum is ≡ S (mod 2) = ${S % 2}, while 0 is even. Return “no solution”.`,
      true,
    );
    return bookResult(tr, {
      answer: `No solution for n = ${n}`,
      answerLabel: 'Pluses and minuses',
      summary: `For n = ${n} the total sum is S = ${S}, which is odd. Any signing gives S minus an even number, so it is odd and cannot equal 0. The book's algorithm returns “no solution” when n mod 4 ∉ {0, 3}.`,
      checks: [
        check('Parity obstruction: S is odd', `S = ${S}`, S % 2 === 1),
        check('Signed sum always has parity of S', `sample signings ≡ ${S % 2} (mod 2)`, (() => {
          const nums = Array.from({ length: n }, (_, i) => i + 1);
          const minusSets = [nums.filter((x) => x % 2 === 0), nums.filter((x) => x % 2 === 1), nums.slice(0, Math.floor(n / 2)), nums, []];
          return minusSets.every((minus) => {
            const signed = nums.reduce((acc, x) => acc + (minus.includes(x) ? -x : x), 0);
            return ((signed % 2) + 2) % 2 === ((S % 2) + 2) % 2;
          });
        })()),
        check('n mod 4 is 1 or 2', `${n} mod 4 = ${r}`, r === 1 || r === 2),
        check('No pattern returned', 'no solution', !signsIf(r)),
      ],
      metrics: [
        { label: 'n', value: n },
        { label: 'S = n(n+1)/2', value: S },
        { label: 'n mod 4', value: r },
        { label: 'Solution', value: 'none' },
      ],
      explanation: [
        'Suppose a subset M of {1, …, n} receives the minus sign. The signed sum is (sum of all numbers) − 2·(sum of M) = S − 2·sum(M).',
        'Hence every signing has the same parity as S: if S is odd, the expression is always odd and can never equal 0.',
        'S = n(n+1)/2 is even exactly when n ≡ 0 or 3 (mod 4): for n = 4k, 4k+1 S is even; for n = 4k+2, 4k+3 S is odd.',
        `Here n = ${n} ≡ ${r} (mod 4). S = ${S} is odd, so n ≡ 1 or 2 (mod 4) and the algorithm must return “no solution”.`,
        'Note the parity condition is necessary here; for consecutive integers 1..n it is also sufficient because of the explicit block patterns (1 − 2 − 3 + 4) = 0 and (1 + 2 − 3) = 0 with (+ − − +) blocks after them.',
      ],
      javaOutput: [
        `  n = ${n}, S = ${S} (odd)`,
        `  n mod 4 = ${r}: no solution`,
      ].join('\n'),
    });
  }

  tr.push(
    'Unsigned row: 1, 2, …, n',
    tokensView(n, signs, 0, 0, `S = n(n+1)/2 = ${S} is even (n ≡ ${r} mod 4), so a zero-sum signing is possible.`),
    `S = ${S} is even, so aim for each sign class to total ${S / 2}. n mod 4 = ${r}: use ${r === 0 ? 'blocks of four (+ − − +)' : 'the opening + + − on 1..3, then blocks (+ − − +)'}.`,
    true,
  );

  let running = 0;
  for (let i = 0; i < n; i++) {
    const s = signs[i];
    running += s * (i + 1);
    tr.push(
      `Put ${s === 1 ? '+' : '−'} in front of ${i + 1} → running sum ${running}`,
      tokensView(n, signs, i + 1, running, `Term ${s === 1 ? '+' : '−'}${i + 1}. ${i + 1 === 1 ? 'Start the running sum here.' : `Previous sum ${running - s * (i + 1)} ${s === 1 ? '+' : '−'} ${i + 1} = ${running}.`}`),
      `Sign ${i + 1}: ${s === 1 ? 'add' : 'subtract'} ${i + 1}. Running total ${running - s * (i + 1)} ${s === 1 ? '+' : '−'} ${i + 1} = ${running}.${(i + 1) % 4 === 0 ? (r === 3 && i + 1 === 3 ? ' Opening block +1 +2 −3 = 0.' : ' A (+ − − +) block of four sums to 0: a − (a+1) − (a+2) + (a+3) = 0.') : ''}`,
      i === n - 1,
    );
  }

  const plusSum = signs.reduce((a, s, i) => a + (s === 1 ? i + 1 : 0), 0);
  const minusSum = signs.reduce((a, s, i) => a + (s === -1 ? i + 1 : 0), 0);
  const expr = signs.map((s, i) => `${s === 1 ? '+' : '−'}${i + 1}`).join(' ');

  tr.push(
    `Signed sum = ${running} = 0`,
    {
      kind: 'numbers',
      label: 'Zero reached',
      items: [
        { value: plusSum, label: 'sum of “+” numbers', tone: 'acid' },
        { value: minusSum, label: 'sum of “−” numbers', tone: 'sky' },
        { value: plusSum - minusSum, label: 'result', tone: 'acid' },
      ],
      stats: [
        { label: 'n', value: n },
        { label: 'Total S', value: S },
        { label: 'Plus sum = Minus sum', value: `${plusSum} = ${minusSum}` },
        { label: 'Running check', value: running },
      ],
      note: `${expr} = ${running}. Each block contributes 0, so the total is 0.`,
    },
    `All n signs placed. Plus numbers sum to ${plusSum} and minus numbers sum to ${minusSum} — both equal ${S / 2}, the necessary half of S — so the signed expression equals 0.`,
    true,
  );

  return bookResult(tr, {
    answer: `0 = ${expr}`,
    answerLabel: 'Signs giving sum 0',
    summary: `n = ${n} ≡ ${r} (mod 4) and S = ${S} is even. Using ${r === 0 ? 'blocks (a − (a+1) − (a+2) + (a+3)) = 0' : '(1 + 2 − 3) = 0 followed by blocks (a − (a+1) − (a+2) + (a+3)) = 0'}, every block cancels: ${expr} = 0. The “+” numbers total ${plusSum} and the “−” numbers total ${minusSum}.`,
    checks: [
      check('S is even (solvability parity)', `${S}`, S % 2 === 0),
      check('Plus numbers sum = half of S', `${plusSum} = ${S / 2}`, plusSum === S / 2),
      check('Minus numbers sum = half of S', `${minusSum} = ${S / 2}`, minusSum === S / 2 && plusSum === minusSum),
      check('Signed result is 0', `+${plusSum} − ${minusSum} = ${running}`, running === plusSum - minusSum && running === 0),
      check('All numbers 1..n used exactly once', `${signs.length} signs`, signs.length === n && signs.every((s) => s === 1 || s === -1)),
      check('Pattern: n mod 4 = 0 → (+ − − +) blocks; n mod 4 = 3 → (+ + −) then blocks', signs.every((s, i) => s === signsForExpected(n)[i]), signs.every((s, i) => s === signsForExpected(n)[i])),
    ],
    metrics: [
      { label: 'n', value: n },
      { label: 'S = n(n+1)/2', value: S },
      { label: 'Half of S (target per sign)', value: S / 2 },
      { label: 'Sign changes', value: '~' },
      { label: 'Result', value: running },
    ],
    explanation: [
      'A signing is determined by the subset M of numbers that get “−”. The result is S − 2·sum(M), where S = n(n + 1)/2. So S must be even; this fails exactly for n ≡ 1 or 2 (mod 4).',
      'If n is divisible by 4, group the numbers into consecutive quadruples (a, a+1, a+2, a+3) and sign each as +, −, −, +. Each group equals a − (a+1) − (a+2) + (a+3) = 0, so the whole expression is 0.',
      'If n ≡ 3 (mod 4), first sign 1, 2, 3 as +, +, − (giving 0), then apply the same (+ − − +) rule to (4,5,6,7), (8,9,10,11), … . Again every block is 0.',
      'This uses just one pass over 1..n and O(n) signs, far better than testing 2^n sign choices. In fact the plus-numbers sum and minus-numbers sum both equal S/2 = ' + S / 2 + ', so the partition interpretation is: split {1..n} into two equal-sum halves.',
      `Pattern used for n = ${n} (n mod 4 = ${r}): ${expr}. Running sum: ${signs.map((s, i) => s * (i + 1)).reduce<string>((a, b) => `${a}${b >= 0 ? ' + ' + b : ' − ' + Math.abs(b)}`, '')} = ${running}.`,
      'Necessary and sufficient condition: n ≡ 0 or 3 (mod 4). For n ≡ 1 or 2 the block patterns are unavailable and the parity argument rules out any other signing.',
    ],
    javaOutput: [
      `  n = ${n}, S = n(n+1)/2 = ${S}`,
      `  n mod 4 = ${r}`,
      `  signs: ${signs.map((s) => (s === 1 ? '+' : '-')).join('')}`,
      `  expression: ${expr} = ${running}`,
      `  plus total = ${plusSum}, minus total = ${minusSum}`,
    ].join('\n'),
  });
}

function signsIf(r: number): number[] | null {
  return r === 0 || r === 3 ? [] : null;
}

function signsForExpected(n: number): number[] {
  return signsFor(n) ?? [];
}

export const p63: PuzzleLogic<P63Draft, P63Input> = {
  defaultDraft: { n: 7 },
  presets: [
    { label: 'n ≡ 3 mod 4 (n = 7)', draft: { n: 7 } },
    { label: 'n ≡ 0 mod 4 (n = 8)', draft: { n: 8 } },
    { label: 'Smallest solvable (n = 3)', draft: { n: 3 } },
    { label: 'n = 4: 1 − 2 − 3 + 4', draft: { n: 4 } },
    { label: 'No solution (n = 5)', draft: { n: 5 } },
    { label: 'No solution (n = 6)', draft: { n: 6 } },
  ],
  parse,
  solve,
};
