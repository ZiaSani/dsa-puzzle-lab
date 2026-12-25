// Puzzle 26 — Find the Rank
// Java: Assignment3Puzzles.solveWordPermutationRank() + factorial(int)
// Original:
//   targetGrid = "TURING";
//   pool = sorted letters {'G','I','N','R','T','U'};
//   rank = 1;
//   for (i = 0; i < 6; i++) {
//       idx = pool.indexOf(targetGrid.charAt(i));
//       rank += idx * factorial(pool.size() - 1);
//       pool.remove(idx);
//   }
//   total = factorial(6); following = factorial(5) + factorial(2);
//   print "6! = 720 | Words after TURING = 5! + 2! = 122"
//   print "Rank of TURING: 598 (check: 598)"   // check = total - following
// Translation notes:
//  - The word is configurable: 2..8 distinct letters A-Z. The ranking loop and
//    factorial() are ported exactly (pool sorted ascending, rank starts at 1).
//  - The literal "6! = ... 5! + 2!" decomposition describes TURING only. For the
//    default word the Java text is reproduced verbatim; for other words the number
//    of words after the target is computed independently by counting lexicographic
//    permutations and the second line still prints (check = total - following).
import { InputError, TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P26Draft = { word: string };
export type P26Input = { word: string };

export type P26Term = {
  i: number;
  ch: string;
  poolBefore: string[];
  idx: number;
  poolSize: number;
  factArg: number;
  factor: number;
  added: number;
  rankBefore: number;
  rankAfter: number;
  poolAfter: string[];
};

export type P26State = {
  phase: 'init' | 'letter' | 'check' | 'done';
  word: string;
  sortedLetters: string[];
  pool: string[];
  terms: P26Term[];
  rank: number;
  finalRank?: number;
  total: number;
  following: number;
  bruteRank: number;
  i: number;
  active?: P26Term;
};

function factorial(n: number): number {
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

const DEFAULT_WORD = 'TURING';

function parse(draft: P26Draft): P26Input {
  const word = (draft.word ?? '').trim().toUpperCase();
  if (word === '') throw new InputError('Enter a word made of distinct letters, e.g. TURING.');
  if (!/^[A-Z]+$/.test(word)) throw new InputError('Use only letters A–Z (no spaces, digits or punctuation).');
  if (word.length < 2 || word.length > 8) throw new InputError('Enter between 2 and 8 letters so the permutation rank stays manageable.');
  if (new Set(word).size !== word.length) throw new InputError('Every letter must be distinct — the Java algorithm uses pool.indexOf() and remove(), which assumes no repeated letters.');
  return { word };
}

/** Count permutations of the sorted letters that come before `word` (lexicographic order). */
function bruteRankCount(sortedLetters: string[], word: string): number {
  const used = new Array<boolean>(sortedLetters.length).fill(false);
  let less = 0;
  for (let i = 0; i < word.length; i++) {
    const target = word[i];
    for (let j = 0; j < sortedLetters.length; j++) {
      if (used[j] || sortedLetters[j] >= target) continue;
      // Fixing sortedLetters[j] at position i leaves (k-1-i)! completions.
      less += factorial(sortedLetters.length - 1 - i);
    }
    used[sortedLetters.indexOf(target)] = true;
  }
  return less + 1;
}

function solve(input: P26Input): SolveOutput {
  const target = input.word;
  const k = target.length;
  const sortedLetters = target.split('').sort();
  const pool: string[] = [...sortedLetters];
  const tr = new TraceCollector();
  const terms: P26Term[] = [];
  const total = factorial(k);

  // Independent check by direct lexicographic counting (also used for "words after").
  const bruteRank = bruteRankCount(sortedLetters, target);
  const following = total - bruteRank;

  tr.push(
    'Sort the letters and set rank = 1',
    {
      phase: 'init',
      word: target,
      sortedLetters: [...sortedLetters],
      pool: [...pool],
      terms: [],
      rank: 1,
      total,
      following,
      bruteRank,
      i: -1,
    },
    {
      detail: `"${target}" has ${k} distinct letters → ${k}! = ${total} permutations of [${sortedLetters.join(', ')}]. Rank starts at 1. At position i, every smaller remaining letter would contribute (remaining − 1)! permutations before the target prefix.`,
    },
  );

  let rank = 1;
  for (let i = 0; i < target.length; i++) {
    const ch = target[i];
    const poolBefore = [...pool];
    const idx = pool.indexOf(ch);
    const poolSize = pool.length;
    const factArg = poolSize - 1;
    const factor = factorial(factArg);
    const added = idx * factor;
    const rankBefore = rank;
    rank += added;
    pool.splice(idx, 1);
    const term: P26Term = { i, ch, poolBefore, idx, poolSize, factArg, factor, added, rankBefore, rankAfter: rank, poolAfter: [...pool] };
    terms.push(term);
    tr.push(
      `${ch} at position ${i + 1}: idx ${idx} × ${factArg}! = ${idx} × ${factor} = +${added} → rank ${rank}`,
      {
        phase: 'letter',
        word: target,
        sortedLetters: [...sortedLetters],
        pool: [...pool],
        terms: terms.map((t) => ({ ...t, poolBefore: [...t.poolBefore], poolAfter: [...t.poolAfter] })),
        rank,
        total,
        following,
        bruteRank,
        i,
        active: term,
      },
      {
        detail: `Remaining pool [${poolBefore.join(', ')}]: ${idx} smaller letter${idx === 1 ? '' : 's'} precede ${ch}, and each can start ${factArg}! = ${factor} permutations → ${idx} × ${factor} = ${added} blocks before "${ch}". Remove ${ch}; rank is now ${rank}.`,
        important: i === target.length - 1,
      },
    );
  }

  tr.push(
    `Lexicographic count check: rank ${rank} vs ${bruteRank} → ${rank === bruteRank ? 'match' : 'MISMATCH'}; words after = ${following}`,
    {
      phase: 'check',
      word: target,
      sortedLetters: [...sortedLetters],
      pool: [],
      terms: terms.map((t) => ({ ...t, poolBefore: [...t.poolBefore], poolAfter: [...t.poolAfter] })),
      rank,
      finalRank: rank,
      total,
      following,
      bruteRank,
      i: k,
    },
    {
      detail: `Independent check: ${following} of the ${total} permutations come after "${target}", so its rank is ${total} − ${following} = ${bruteRank}. The factorial algorithm returned ${rank}.${
        target === DEFAULT_WORD ? ` Original Java line: 6! = 720 | Words after TURING = 5! + 2! = 122.` : ''
      }`,
      important: true,
    },
  );

  tr.push(
    `Rank of ${target} = ${rank}`,
    {
      phase: 'done',
      word: target,
      sortedLetters: [...sortedLetters],
      pool: [],
      terms: terms.map((t) => ({ ...t, poolBefore: [...t.poolBefore], poolAfter: [...t.poolAfter] })),
      rank,
      finalRank: rank,
      total,
      following,
      bruteRank,
      i: k,
    },
    { detail: `All ${k} letters consumed; ${total} total permutations; ${following} words follow "${target}".`, important: true },
  );

  const isDefault = target === DEFAULT_WORD;
  const check = total - following;
  const javaOutput = isDefault
    ? [`  6! = ${total} | Words after TURING = 5! + 2! = ${following}`, `  Rank of TURING: ${rank} (check: ${check})`].join('\n')
    : [`  ${k}! = ${total} | Words after ${target} = ${following}`, `  Rank of ${target}: ${rank} (check: ${check})`].join('\n');

  const frames = tr.finish();
  return {
    ...frames,
    answer: `Rank ${rank} of ${total}`,
    answerLabel: `Lexicographic rank of "${target}"`,
    summary: `"${target}" is permutation number ${rank} of ${total} (${k}! = ${total}) in lexicographic order; ${following} permutations come after it.`,
    checks: [
      { label: 'Factorial rank = independent lexicographic count', value: `${rank} = ${bruteRank}`, ok: rank === bruteRank },
      { label: 'Sum of block contributions = rank − 1', value: `${terms.reduce((s, t) => s + t.added, 0)} = ${rank - 1}`, ok: terms.reduce((s, t) => s + t.added, 0) === rank - 1 },
      { label: 'rank + words after = total permutations', value: `${rank} + ${following} = ${total}`, ok: rank + following === total },
      { label: 'Total = k!', value: `${k}! = ${total}`, ok: total === factorial(k) },
    ],
    metrics: [
      { label: 'Letters', value: k },
      { label: 'Total permutations', value: total },
      { label: 'Rank', value: rank },
      { label: 'Words after', value: following },
      { label: 'Factorial terms', value: k },
    ],
    explanation: [
      'Order all permutations of the sorted letters alphabetically. The rank of a permutation is its 1-based position in this list.',
      'Factoradic / Lehmer code: fix the target letter by letter. At position i, let idx be the number of still-unused letters smaller than the target letter. Each such letter would start a block of (remaining − 1)! permutations that all come before the target, so add idx × (remaining − 1)! to the rank.',
      `For "${target}" the sorted pool is [${sortedLetters.join(', ')}]. The terms are: ${terms.map((t) => `${t.ch}: ${t.idx}×${t.factArg}! = ${t.added}`).join(', ')}. Adding them to 1 gives ${rank}.`,
      `Why it works: blocks are disjoint and ordered — every permutation either starts with a smaller letter (counted by the first term), or shares the first letter and is decided recursively by the next position. After all letters are fixed, rank = 1 + number of permutations before it.`,
      `Cross-check: the Java program also notes that ${total} − word count gives ${check}. For TURING the original computes the words after as 5! + 2! = 122 (the 5! block starting with U and the 2! tail after TURIN…G), and total − 122 = 598 = rank. In this app the "words after" count is computed independently for any word by counting lexicographic completions, and the printed check is still total − following.`,
      `Complexity: k multiplications for the rank (O(k) arithmetic, O(k²) with list removals on a pool of ≤ 8 letters), and k! for the independent count (at most 8! = 40,320).`,
    ],
    javaOutput,
  };
}

export const p26: PuzzleLogic<P26Draft, P26Input> = {
  defaultDraft: { word: 'TURING' },
  presets: [
    { label: 'Java word (TURING)', draft: { word: 'TURING' } },
    { label: 'First permutation (ABC)', draft: { word: 'ABC' } },
    { label: 'Last permutation (CBA)', draft: { word: 'CBA' } },
    { label: 'Four letters (MATH)', draft: { word: 'MATH' } },
  ],
  parse,
  solve,
};
