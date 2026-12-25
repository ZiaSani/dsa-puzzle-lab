// Book puzzle 65 — Code Guessing
// A secret binary code of length n is guessed with n yes/no questions, where
// each answer is the number of positions in which the question matches the code.
// Questions: 00…0, then 10…0, 110…0, …, 11…10. Answer a_i to question i.
//   a_1 = number of zeros in the secret code.
//   For i = 2..n: position i-1 changes from 0 to 1 between questions i-1 and i,
//   so bit_{i-1} = 1 iff a_i > a_{i-1} (then a_i = a_{i-1} + 1; else -1).
//   The last bit is 0 iff a_1 equals the zeros already counted in positions 1..n-1.
import { InputError, type PuzzleLogic } from '../types';
import type { GridCell, ViewSpec } from '../bookView';
import { BookTrace, bookResult, check } from './bookKit';

export type P65Draft = { code: string };
export type P65Input = { code: string };

function parse(draft: P65Draft): P65Input {
  if (typeof draft.code !== 'string' || !/^[01]+$/.test(draft.code.trim())) throw new InputError('The secret code must be a binary string of 0s and 1s.');
  const code = draft.code.trim();
  if (code.length < 2 || code.length > 8) throw new InputError('Code length must be between 2 and 8 bits.');
  return { code };
}

function questionFor(i: number, n: number): string {
  if (i === 1) return '0'.repeat(n);
  return '1'.repeat(i - 1) + '0'.repeat(n - i + 1);
}

function view(n: number, rows: [string, number, string][], deduced: (string | null)[], label: string, note: string, highlightLast: boolean): Extract<ViewSpec, { kind: 'table' }> {
  const table: Extract<ViewSpec, { kind: 'table' }> = {
    kind: 'table',
    label: 'Questions and answers',
    colHeaders: ['i', 'question q_i', 'matches a_i', 'conclusion'],
    rowHeaders: rows.map((_, i) => String(i + 1)),
    rows: rows.map(([q, a, c]) => [q, a, c]),
    highlight: highlightLast && rows.length ? [[rows.length - 1, 1], [rows.length - 1, 2], [rows.length - 1, 3]] : [],
    stats: [
      { label: 'Code length n', value: n },
      { label: 'Questions asked', value: `${rows.length} / ${n}` },
      { label: 'Bits deduced', value: `${deduced.filter((b) => b !== null).length} / ${n}` },
      { label: 'Matches in last answer', value: rows.length ? rows[rows.length - 1][1] : '—' },
    ],
    note,
  };
  void label;
  return table;
}

function codeStrip(n: number, bits: (string | null)[], label: string): Extract<ViewSpec, { kind: 'grid' }> {
  const cells: GridCell[][] = [
    Array.from({ length: n }, (_, i) => ({
      text: bits[i] ?? '?',
      sub: `c${i + 1}`,
      tone: bits[i] === null ? ('muted' as const) : bits[i] === '1' ? ('acid' as const) : ('sky' as const),
      ring: bits[i] !== null,
    })),
  ];
  return {
    kind: 'grid',
    label,
    cells,
    cellSize: 'md',
    stats: [
      { label: 'Deduced', value: `${bits.filter((b) => b !== null).length} / ${n}` },
      { label: 'Deduced prefix', value: bits.slice(0, n - 1).every((b) => b !== null) ? bits.slice(0, n - 1).join('') : 'incomplete' },
    ],
    note: 'Positions are filled from the answer differences; the final bit comes from the first answer (total number of zeros).',
  };
}

function solve(input: P65Input) {
  const code = input.code;
  const n = code.length;
  const tr = new BookTrace();
  const answers: number[] = [];
  const rows: [string, number, string][] = [];
  const bits: (string | null)[] = Array(n).fill(null);

  tr.push(
    'Secret code hidden — questions prepared',
    {
      ...codeStrip(n, bits, 'Secret code (unknown)'),
      stats: [
        { label: 'Code length n', value: n },
        { label: 'Questions to ask', value: n },
        { label: 'Bits known', value: 0 },
      ],
      note: 'Question i has its first i−1 bits equal to 1 and the rest 0 (question 1 is all zeros). Each answer is the number of matching positions.',
    },
    `The ${n} questions are fixed in advance: 00…0, 10…0, 110…0, …, 11…10. Each answer is a count of matching bits between the question and the secret code, so each answer is between 0 and ${n}.`,
    true,
  );

  for (let i = 1; i <= n; i++) {
    const q = questionFor(i, n);
    let matches = 0;
    for (let k = 0; k < n; k++) if (q[k] === code[k]) matches++;
    const expect = q.split('').reduce((acc, ch, k) => acc + (ch === code[k] ? 1 : 0), 0);
    if (expect !== matches) throw new Error('question simulation mismatch');
    answers.push(matches);
    let conclusion: string;
    if (i === 1) {
      conclusion = `a₁ = zeros in code = ${matches}`;
      rows.push([q, matches, conclusion]);
      tr.push(
        `Ask q₁ = ${q} → a₁ = ${matches}`,
        {
          ...view(n, rows, bits, 'Question 1', `a₁ counts positions where the question's 0 matches the code's 0, so a₁ = number of 0s in the secret code = ${matches}.`, true),
          kind: 'table',
          note: `The all-zero question matches exactly the zero bits of the code: a₁ = ${matches} is the total number of zeros.`,
        },
        `Question 1: ${q}. It matches the secret code in ${matches} positions. Since q₁ is all zeros, a₁ = ${matches} is exactly the number of zero bits in the code.`,
      );
    } else {
      const prev = answers[i - 2];
      const diff = matches - prev;
      const bit = diff > 0 ? '1' : '0';
      bits[i - 2] = bit;
      conclusion = `a_${i} − a_${i - 1} = ${diff > 0 ? '+' : ''}${diff} → bit ${i - 1} = ${bit}`;
      rows.push([q, matches, conclusion]);
      tr.push(
        `Ask q_${i} = ${q} → a_${i} = ${matches}; bit ${i - 1} = ${bit}`,
        view(n, rows, bits, `Question ${i}`, `Question ${i - 1} and question ${i} differ only in position ${i - 1} (0 → 1). If the secret bit there is 1, the match count goes up by 1; if it is 0, the count drops by 1. a_${i} − a_${i - 1} = ${matches} − ${prev} = ${diff}, so bit ${i - 1} = ${bit}.`, true),
        `q_${i} has 1s in positions 1..${i - 1}. Compared with q_${i - 1}, only position ${i - 1} changed (0 → 1). Answer difference ${diff > 0 ? '+' : ''}${diff} tells us secret position ${i - 1} is ${bit === '1' ? '1 (new match gained)' : '0 (match lost)'}.`,
      );
    }
  }

  const zerosPrefix = bits.slice(0, n - 1).filter((b) => b === '0').length;
  const lastBit = answers[0] === zerosPrefix + 1 ? '0' : '1';
  // Equivalent: a1 counts all zeros; the first n-2 bits are known, so the last bit adds one zero iff it is 0.
  const lastFromA1 = answers[0] - zerosPrefix;
  bits[n - 1] = lastBit;
  const ded = bits.join('');

  tr.push(
    `Last bit: a₁ = ${answers[0]} zeros, prefix has ${zerosPrefix} zeros → bit ${n} = ${lastBit}`,
    {
      ...view(n, rows, bits, 'All answers collected', `The first ${n - 1} bits are known from the differences. Counting their zeros gives ${zerosPrefix}. Answer a₁ = ${answers[0]} is the total number of zeros in the whole code, so the last bit must be ${lastBit}.`, true),
      note: `a₁ = ${answers[0]}; zeros among deduced bits c1..c${n - 1} = ${zerosPrefix}; difference = ${lastFromA1}, so c${n} = ${lastBit}.`,
    },
    `The first ${n - 1} bits were reconstructed from the ${n - 1} answer differences. The first answer says the whole code contains ${answers[0]} zeros; the prefix already has ${zerosPrefix}, so the last bit is ${lastBit}.`,
    true,
  );

  tr.push(
    `Deduced code: ${ded}${ded === code ? ' — matches the secret code' : ' — MISMATCH'}`,
    {
      ...codeStrip(n, bits, 'Deduced code'),
      kind: 'grid',
      stats: [
        { label: 'Code length n', value: n },
        { label: 'Questions asked', value: n },
        { label: 'Deduced code', value: ded },
        { label: 'Secret code', value: code },
        { label: 'Matches secret', value: ded === code ? 'yes' : 'no' },
      ],
      note: `The secret code is ${code}; the answers uniquely reconstructed ${ded}.`,
    },
    `Reconstructed code = ${ded}. It equals the secret code used for the simulation, so the n = ${n} answers determine the code uniquely.`,
    true,
  );

  const allBits = bits.every((b) => b === '0' || b === '1');
  const diffsOk = answers.slice(1).every((a, k) => Math.abs(a - answers[k]) === 1);
  return bookResult(tr, {
    answer: `Secret code = ${ded} (found with ${n} questions)`,
    answerLabel: 'Recovered code',
    summary: `Ask all-zero first: its answer a₁ is the number of zeros. Each later question flips one more leading bit from 0 to 1, so the change in answer reveals the bit just before it (+1 means 1, −1 means 0). That gives the first n − 1 bits; the total number of zeros a₁ decides the last bit. Recovered: ${ded}.`,
    checks: [
      check('Exactly n questions asked', `${answers.length} = ${n}`, answers.length === n),
      check('First answer equals zeros in the code', `a₁ = ${answers[0]}, zeros = ${code.split('').filter((c) => c === '0').length}`, answers[0] === code.split('').filter((c) => c === '0').length),
      check('Each consecutive answer differs by exactly 1', answers.slice(1).map((a, k) => a - answers[k]).join(', '), diffsOk),
      check('Every bit reconstructed', `${bits.filter((b) => b !== null).length} / ${n}`, allBits),
      check('Deduced code equals the secret code', ded, ded === code),
    ],
    metrics: [
      { label: 'Code length n', value: n },
      { label: 'Questions asked', value: n },
      { label: 'Recovered code', value: ded },
      { label: 'Answer vector a', value: answers.join(', ') },
    ],
    explanation: [
      'Let the secret bits be c₁, c₂, …, cₙ. Question i has 1s in positions 1..i−1 and 0s afterwards; question 1 is all zeros.',
      'Answer a₁ counts the matching positions between 00…0 and the code. A zero question bit matches exactly when cⱼ = 0, so a₁ is the number of zeros in the code.',
      'For i ≥ 2, questions i−1 and i differ only at position i−1: q_{i−1} has 0 there while q_i has 1. All other positions are identical. Therefore a_i − a_{i−1} = +1 if c_{i−1} = 1 (the match is gained), and −1 if c_{i−1} = 0 (the match is lost). So c_{i−1} = 1 iff a_i > a_{i−1}.',
      'This recovers c₁, …, c_{n−1} from the n answers. The last bit cₙ is not touched by any difference, but a₁ counts all zeros: cₙ = 0 exactly when a₁ equals (zeros among c₁..c_{n−1}) + 1, and cₙ = 1 otherwise.',
      'Uniqueness: any other binary code producing the same answers would have the same zero count a₁ and the same adjacent differences, hence the same first n−1 bits and then the same last bit. So n questions always suffice.',
      'Optimality/limits: each question returns an integer from 0 to n, so information-theoretically n questions are still needed by this scheme; the book’s construction uses exactly n and handles any n ≥ 2. Here the answers were ' + answers.join(', ') + ', giving ' + ded + '.',
      'Complexity: O(n²) character comparisons to evaluate the n answers (O(n) if updated incrementally), O(n) to reconstruct.',
    ],
    javaOutput: [
      ...rows.map(([q, a, c]) => `  q=${q} -> ${a} (${c})`),
      `  a = [${answers.join(', ')}]`,
      `  deduced code = ${ded}`,
      `  questions asked = ${n}`,
    ].join('\n'),
  });
}

export const p65: PuzzleLogic<P65Draft, P65Input> = {
  defaultDraft: { code: '10110' },
  presets: [
    { label: 'Book example (10110 → 5 questions)', draft: { code: '10110' } },
    { label: 'All zeros (0000)', draft: { code: '0000' } },
    { label: 'All ones (1111)', draft: { code: '1111' } },
    { label: 'Length 2 (10)', draft: { code: '10' } },
    { label: 'Length 7 (1101001)', draft: { code: '1101001' } },
  ],
  parse,
  solve,
};
