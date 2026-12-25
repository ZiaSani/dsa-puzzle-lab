// Book puzzle 77 — Searching for a Pattern
// Products (11…1 k ones) × (11…1 k ones).
//   Decimal: for k ≤ 9 the result is 123…k…321 (a palindrome). For k ≥ 10
//   carries break the pattern (k = 10 → 1234567900987654321, not a palindrome).
//   Binary: repunit_k = 2^k − 1, and (2^k − 1)² = 2^(2k) − 2^(k+1) + 1, whose
//   binary form is (k−1 ones)(k zeros)1 for every k (with "01" = 1 for k = 1).
// The trace computes everything with BigInt and compares strings directly.
import type { PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P77Draft = { k: number };
export type P77Input = { k: number };

function parse(draft: P77Draft): P77Input {
  return { k: reqInt(draft.k, 'number of 1s k', 1, 18) };
}

function repunit(k: number): bigint {
  let v = 0n;
  for (let i = 0; i < k; i++) v = v * 10n + 1n;
  return v;
}

function decimalPattern(k: number): string {
  if (k <= 9) {
    let s = '';
    for (let i = 1; i <= k; i++) s += String(i);
    for (let i = k - 1; i >= 1; i--) s += String(i);
    return s;
  }
  return '';
}

function productView(k: number, value: bigint, expected: string, label: string, note: string): ViewSpec {
  const s = value.toString();
  const palindrome = s === [...s].reverse().join('');
  return {
    kind: 'numbers',
    label,
    items: [
      { value: '1'.repeat(k), label: `repunit k = ${k}` },
      { value: '×', label: 'multiplied by itself', tone: 'muted' },
      { value: s, label: 'product', tone: k <= 9 ? 'acid' : 'amber' },
      { value: expected || '—', label: k <= 9 ? 'expected 123…k…321' : 'decimal pattern breaks', tone: k <= 9 ? 'sky' : 'rose' },
    ],
    stats: [
      { label: 'k', value: k },
      { label: 'Digits in product', value: s.length },
      { label: 'Product is a palindrome', value: palindrome ? 'yes' : 'no' },
      { label: 'Matches 123…k…321', value: k <= 9 && s === expected ? 'yes' : 'no' },
    ],
    note,
  };
}

function binaryView(k: number, label: string, note: string): ViewSpec {
  const r = (1n << BigInt(k)) - 1n;
  const sq = r * r;
  const actual = sq.toString(2);
  // BigInt's toString(2) has no leading zero, so the k = 1 form "01₂" compares as "1".
  const expected = k === 1 ? '1' : '1'.repeat(k - 1) + '0'.repeat(k) + '1';
  return {
    kind: 'numbers',
    label,
    items: [
      { value: r.toString(2), label: `${k} ones = 2^${k} − 1`, tone: 'sky' },
      { value: '×', label: 'itself', tone: 'muted' },
      { value: actual, label: 'binary product', tone: actual === expected ? 'acid' : 'rose' },
      { value: expected, label: k === 1 ? 'k−1 = 0 ones, k = 1 zero, final 1 (01₂ = 1)' : `${k - 1} ones, ${k} zeros, 1`, tone: 'violet' },
    ],
    stats: [
      { label: 'k', value: k },
      { label: 'Repunit value', value: r.toString() },
      { label: 'Square (decimal)', value: sq.toString() },
      { label: 'Binary digits', value: actual.length },
      { label: 'Matches binary pattern', value: actual === expected ? 'yes' : 'no' },
    ],
    note,
  };
}

function solve(input: P77Input) {
  const k = input.k;
  const tr = new BookTrace();
  const r = repunit(k);
  const sq = r * r;
  const expected = decimalPattern(k);
  const decimalOk = k <= 9 && sq.toString() === expected;
  const binaryOk = (() => {
    const rr = (1n << BigInt(k)) - 1n;
    return (rr * rr).toString(2) === (k === 1 ? '1' : '1'.repeat(k - 1) + '0'.repeat(k) + '1');
  })();
  // Computed facts used by the checks (not assumed):
  const smallPatternsOk = [1, 2, 3, 4, 5, 6, 7, 8, 9].every((j) => {
    const rr = repunit(j);
    return (rr * rr).toString() === decimalPattern(j);
  });
  const tenSq = repunit(10) * repunit(10);
  const tenStr = tenSq.toString();
  const tenWouldBePyramid = '12345678910' + '987654321';
  const tenFails = tenStr === '1234567900987654321' && tenStr !== tenWouldBePyramid && tenStr !== [...tenStr].reverse().join('');
  const thisKMatchesPattern = sq.toString() === expected;

  tr.push(
    'Question: does the 1×1, 11×11, 111×111, … pattern last?',
    {
      kind: 'numbers',
      label: 'The pattern',
      items: [
        { value: 1, label: '1 × 1' },
        { value: 121, label: '11 × 11' },
        { value: 12321, label: '111 × 111' },
        { value: 1234321, label: '1111 × 1111' },
        { value: '…', label: 'up to nine 1s', tone: 'acid' },
      ],
      stats: [
        { label: 'k', value: k },
        { label: 'Decimal pattern holds for', value: 'k ≤ 9 only' },
        { label: 'Binary pattern holds for', value: 'every k' },
      ],
      note: 'In base 10 the pyramid 123…k…321 works while k ≤ 9. In base 2 the product of k ones with itself is always (k−1 ones) followed by k zeros and a final 1.',
    },
    `We test k = ${k} ones. The decimal pyramid has a single middle digit only up to k = 9; beyond that carrying between positions destroys it. In binary, no carrying conflict occurs and the pattern is proved for every k.`,
    true,
  );

  tr.push(
    `Decimal: ${r.toString()} × ${r.toString()} = ${sq.toString()}`,
    productView(k, sq, expected, `Decimal product for k = ${k}`, k <= 9
      ? `Digits increase 1,2,…,${k} then decrease back to 1, with exactly k = ${k} as the unique middle digit.`
      : `For k = ${k} the product has ${sq.toString().length} digits and is ${sq.toString() === [...sq.toString()].reverse().join('') ? '' : 'not '}a palindrome; carries between adjacent digit positions break the growing-then-shrinking pyramid.`),
    k <= 9
      ? `Decimal pattern holds: ${'1'.repeat(k)}² = ${sq.toString()}.`
      : `Decimal pattern breaks at k = ${k}: the product is ${sq.toString()}, not the pyramid 123…${k > 10 ? '10' : ''}…321 (a middle “10” is not a single digit and carrying distorts the neighbours).`,
    true,
  );

  const b = binaryView(k, `Binary: repunit of ${k} ones squared`, `Write the k ones as a binary number: 11…1₂ = 2^${k} − 1 = ${((1n << BigInt(k)) - 1n).toString()}. Squaring gives 2^(2${k}) − 2·2^${k} + 1 = 2^${2 * k} − 2^${k + 1} + 1, which in binary is a run of ${k - 1} ones followed by ${k} zeros and a 1.`);
  tr.push(
    `Binary: ${((1n << BigInt(k)) - 1n).toString(2)}² = ${(((1n << BigInt(k)) - 1n) ** 2n).toString(2)} — pattern holds`,
    b,
    `In binary the pattern never breaks: (2^k − 1)² = 2^(2k) − 2^(k+1) + 1. For k = ${k}: ${(k === 1 ? '0 + ' : '1'.repeat(k - 1) + '')}${'0'.repeat(k)}1 = ${(((1n << BigInt(k)) - 1n) ** 2n).toString(2)}.`,
    true,
  );

  tr.push(
    'Conclusion: decimal pattern stops at k = 10; binary pattern continues forever',
    {
      kind: 'numbers',
      label: 'Answer',
      items: [
        { value: k <= 9 ? 'Yes in decimal for this k' : 'No in decimal for this k', label: `decimal k = ${k}`, tone: k <= 9 ? 'acid' : 'amber' },
        { value: expected || sq.toString(), label: k <= 9 ? 'pattern value' : 'actual product', tone: 'sky' },
        { value: 'Always in binary', label: 'provable identity', tone: 'acid' },
      ],
      stats: [
        { label: 'Decimal pattern valid for', value: 'k = 1..9' },
        { label: 'Decimal fails from', value: 'k = 10' },
        { label: 'Example k = 10', value: '1234567900987654321' },
        { label: 'k = 1 binary edge', value: '01₂ = 1' },
      ],
      note: '1,111,111,111² = 1,234,567,900,987,654,321. The binary identity (11…1₂)² = (11…1)00…01₂ has no carries to conflict and holds for all k ≥ 1.',
    },
    `For k = ${k}: decimal ${k <= 9 ? 'matches' : 'does not match'} the pyramid; binary ${binaryOk ? 'matches' : 'does not match'} the established pattern. The decimal pattern fails from k = 10 onward (e.g. 1111111111² = 1234567900987654321), while the binary pattern is a theorem for all k.`,
    true,
  );

  return bookResult(tr, {
    answer: k <= 9
      ? `For k = ${k}: decimal ${sq.toString()} keeps the pattern; in binary the pattern holds for every k`
      : `For k = ${k}: decimal pattern fails — ${sq.toString()}; binary pattern holds for every k`,
    answerLabel: 'Does the pattern continue?',
    summary: `As decimals, k ones squared is the palindrome 123…k…321 only for k ≤ 9. For k = ${k} the product is ${sq.toString()}, which ${decimalOk ? 'still matches' : 'breaks the pattern because carrying creates multi-digit middle values (1,111,111,111² = 1,234,567,900,987,654,321)'}. As binary numbers the pattern never breaks: (2^k − 1)² = (k−1 ones) (k zeros) 1 for every k ≥ 1.`,
    checks: [
      check('Decimal repunit squared computed exactly with BigInt', `${r}² = ${sq}`, r === repunit(k) && sq === r * r),
      check('Decimal pattern 123…j…321 holds for every j = 1..9 (computed by squaring)', smallPatternsOk ? 'j = 1..9 all match' : 'mismatch found', smallPatternsOk),
      check('Decimal pattern fails at k = 10 (book example)', tenStr, tenFails),
      check('For this k, product matches the pyramid exactly when k ≤ 9', k <= 9 ? `${sq} ${thisKMatchesPattern ? '=' : '≠'} ${expected}` : `${sq} ≠ pyramid`, decimalOk === (k <= 9) && thisKMatchesPattern === (k <= 9)),
      check('1111111111² computes to 1234567900987654321 (book k = 10 example)', k === 10 ? sq.toString() : tenStr, tenFails && (k !== 10 || sq.toString() === tenStr)),
      check('Binary pattern (k−1 ones)(k zeros)1 matches for this k', binaryOk ? 'yes' : 'no', binaryOk),
      check('Binary identity uses repunit 2^k − 1', `2^${k} − 1 = ${((1n << BigInt(k)) - 1n).toString()}`, (1n << BigInt(k)) - 1n === BigInt('0b' + '1'.repeat(k))),
    ],
    metrics: [
      { label: 'Number of ones k', value: k },
      { label: 'Decimal product', value: sq.toString() },
      { label: 'Decimal palindrome', value: sq.toString() === [...sq.toString()].reverse().join('') ? 'yes' : 'no' },
      { label: 'Decimal pattern holds', value: k <= 9 ? 'yes' : 'no' },
      { label: 'Binary pattern holds', value: binaryOk ? 'yes' : 'no' },
      { label: 'Decimal fails from', value: 'k = 10' },
    ],
    explanation: [
      'Base-10 observation: 1² = 1, 11² = 121, 111² = 12321, 1111² = 1234321, and so on up to nine 1s: 111,111,111² = 12,345,678,987,654,321. The product of k ones is the sum of k shifted repunits, and while k ≤ 9 no column sum reaches 10, so the digits simply climb 1, 2, …, k and fall back.',
      'At k = 10 the middle column receives 10 and carries: 1,111,111,111² = 1,234,567,900,987,654,321, which is not the pyramid 12345678910987654321. So the decimal pattern does not continue past k = 9.',
      'Binary reconsideration: treat the k ones as a binary numeral. 11…1₂ (k ones) = 1 + 2 + … + 2^(k−1) = 2^k − 1.',
      'Then (2^k − 1)² = 2^(2k) − 2·2^k + 1 = 2^(2k) − 2^(k+1) + 1. In binary, 2^(2k) is a 1 followed by 2k zeros; subtracting 2^(k+1) borrows from that leading 1 and leaves ones in positions k+1 … 2k−1 (that is k−1 ones) and zeros below; adding 1 sets the units bit.',
      'So the binary square is exactly (k−1 ones)(k zeros)1. For k = 1 this reads “01” = 1, matching 1² = 1; for k = 2, 11₂ = 3 and 3² = 9 = 1001₂ = (1 one)(2 zeros)1.',
      'This binary identity is proved algebraically for every k, so the binary pattern never fails, unlike the decimal one. The decimal coincidence for k ≤ 9 has no carry-free analogue past the base size.',
      `For k = ${k}: decimal product ${sq.toString()} (palindrome: ${sq.toString() === [...sq.toString()].reverse().join('') ? 'yes' : 'no'}, pattern ${decimalOk ? 'holds' : 'fails'}); binary product ${(((1n << BigInt(k)) - 1n) ** 2n).toString(2)} = ${binaryOk ? 'pattern holds' : 'mismatch'}.`,
      'Computing 10^k rs with BigInt: k ≤ 18 only needs a few dozen decimal digits, so exact string comparison is immediate.',
    ],
    javaOutput: [
      `  k = ${k}`,
      `  decimal: ${'1'.repeat(k)} * ${'1'.repeat(k)} = ${sq}`,
      k <= 9 ? `  decimal pattern 123...${k}...321 = ${expected} (matches)` : `  decimal pattern fails for k >= 10`,
      `  binary: ${((1n << BigInt(k)) - 1n).toString(2)}^2 = ${(((1n << BigInt(k)) - 1n) ** 2n).toString(2)} (pattern ${binaryOk ? 'holds' : 'fails'} for all k)`,
    ].join('\n'),
  });
}

export const p77: PuzzleLogic<P77Draft, P77Input> = {
  defaultDraft: { k: 9 },
  presets: [
    { label: 'Last decimal pyramid (k = 9)', draft: { k: 9 } },
    { label: 'First decimal failure (k = 10)', draft: { k: 10 } },
    { label: 'Small case (k = 4)', draft: { k: 4 } },
    { label: 'k = 1 binary edge (01₂ = 1)', draft: { k: 1 } },
    { label: 'Larger k = 15 (fails in decimal)', draft: { k: 15 } },
  ],
  parse,
  solve,
};
