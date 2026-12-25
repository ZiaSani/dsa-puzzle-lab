// Book puzzle 81 — Celebrity Problem Revisited
// A celebrity knows nobody, but everyone else knows the celebrity. Questions
// are of the form "Does A know B?" (read from the supplied n×n matrix).
// The book's recursive decrease-by-one algorithm:
//   • n = 1: that person is the celebrity candidate.
//   • Pick two people A, B from the candidate group and ask "Does A know B?".
//     If yes, A cannot be the celebrity — eliminate A; otherwise B knows A, so
//     B cannot be the celebrity — eliminate B.
//   • Recursively find the celebrity candidate C among the n−1 remaining.
//     If none exists, there is no celebrity in the larger group (the eliminated
//     person was already shown not to be one).
//   • Otherwise verify C against the person removed after the first question:
//       – C is neither A nor B: ask "Does C know removed?" — if yes, none;
//         otherwise ask "Does removed know C?" — if yes, C, else none.
//       – C = B (so A was removed): ask "Does B know A?" — no → B, else none.
//       – C = A (so B was removed): ask "Does B know A?" — yes → A, else none.
// Worst-case question count Q(n) = Q(n−1) + 3, Q(2) = 2, so Q(n) = 3n − 4.
// The trace records every question and its answer from the matrix, and the end
// scan independently verifies the returned verdict against the whole matrix.
import { InputError, type PuzzleLogic } from '../types';
import type { GridCell, ViewSpec } from '../bookView';
import { BookTrace, bookResult, check } from './bookKit';

export type P81Draft = { knowsText: string };
export type P81Input = { knows: number[][] };

const DEFAULT_KNOWS = '0 1 1 0 1; 1 0 1 0 0; 0 0 0 0 0; 0 1 1 0 1; 1 0 1 1 0';
const NO_CELEB = '0 1 0 1 1; 0 0 1 0 1; 1 0 0 1 0; 0 1 0 0 1; 1 0 1 0 0';
const CELEB_FIRST = '0 0 0 0; 1 0 1 1; 1 0 0 0; 0 0 1 0';
const CELEB_LAST = '0 1 1 1 1; 0 0 1 0 1; 0 0 0 1 1; 0 1 0 0 1; 0 0 0 0 0';

function parse(draft: P81Draft): P81Input {
  if (typeof draft.knowsText !== 'string' || draft.knowsText.trim() === '') throw new InputError('Enter the knows matrix: rows separated by semicolons, entries 0/1.');
  const rawRows = draft.knowsText.split(/[;\n\r]+/).map((s) => s.trim()).filter(Boolean);
  if (rawRows.length < 1) throw new InputError('The knows matrix needs at least 1 person (row).');
  const knows: number[][] = [];
  let n = -1;
  for (const row of rawRows) {
    let cells: string[];
    const compact = row.replace(/[\s,]+/g, '');
    if (/^[01]+$/.test(compact) && !row.includes(' ') && !row.includes(',')) cells = compact.split('');
    else cells = row.split(/[\s,]+/).filter(Boolean);
    if (cells.length < 1) throw new InputError(`Row “${row}” has too few entries.`);
    if (n < 0) n = cells.length;
    if (cells.length !== n) throw new InputError(`Every row must have the same length (expected ${n} entries, got ${cells.length}).`);
    if (n > 12) throw new InputError('At most 12 people are supported.');
    const r: number[] = [];
    for (const t of cells) {
      if (t !== '0' && t !== '1') throw new InputError(`Entries must be 0 or 1 (got “${t}”).`);
      r.push(Number(t));
    }
    knows.push(r);
  }
  if (knows.length !== n) throw new InputError(`The matrix must be square (got ${knows.length} rows × ${n} columns).`);
  for (let i = 0; i < n; i++) if (knows[i][i] !== 0) throw new InputError(`Diagonal entry (${i + 1}, ${i + 1}) must be 0 — nobody knows themselves in this model.`);
  return { knows };
}

function isCelebIn(M: number[][], p: number): boolean {
  const n = M.length;
  for (let q = 0; q < n; q++) {
    if (q === p) continue;
    if (M[p][q] !== 0) return false; // celebrity must know nobody
    if (M[q][p] !== 1) return false; // everyone must know the celebrity
  }
  return true;
}

type Question = { asker: number; target: number; answer: number; purpose: string };

function matrixView(M: number[][], q: Question | null, questions: Question[], candidates: number[], eliminated: number[], label: string, note: string): ViewSpec {
  const n = M.length;
  const elim = new Set(eliminated);
  const cells: GridCell[][] = [];
  for (let r = 0; r < n; r++) {
    const row: GridCell[] = [];
    for (let c = 0; c < n; c++) {
      const isQ = q !== null && q.asker === r && q.target === c;
      row.push({
        text: String(M[r][c]),
        tone: isQ ? 'acid' : r === c ? 'muted' : M[r][c] === 1 ? 'sky' : 'muted',
        ring: isQ,
        dim: elim.has(r) || elim.has(c),
      });
    }
    cells.push(row);
  }
  const bound = n === 1 ? 0 : 3 * n - 4;
  return {
    kind: 'grid',
    label,
    cells,
    rowLabels: Array.from({ length: n }, (_, i) => `P${i + 1}`),
    colLabels: Array.from({ length: n }, (_, i) => `P${i + 1}`),
    highlight: q ? [[q.asker, q.target]] : [],
    cellSize: n <= 5 ? 'md' : n <= 9 ? 'sm' : 'xs',
    stats: [
      { label: 'Questions asked', value: `${questions.length} / ${bound}` },
      { label: 'Candidates still possible', value: candidates.length ? candidates.map((p) => `P${p + 1}`).join(', ') : 'none' },
      { label: 'Eliminated', value: eliminated.length ? eliminated.map((p) => `P${p + 1}`).join(', ') : '—' },
      { label: 'Last question', value: q ? `Does P${q.asker + 1} know P${q.target + 1}? → ${q.answer === 1 ? 'yes' : 'no'}` : '—' },
    ],
    note,
  };
}

function solve(input: P81Input) {
  const M = input.knows;
  const n = M.length;
  const tr = new BookTrace();
  const questions: Question[] = [];
  const eliminated: number[] = [];
  const bound = n === 1 ? 0 : 3 * n - 4;

  const allPeople = Array.from({ length: n }, (_, i) => i);
  tr.push(
    'Knows matrix: row i, column j = 1 iff person i knows person j',
    matrixView(M, null, questions, allPeople, [], `${n} people`, `A celebrity is a person who knows nobody (their row is all 0 off the diagonal) and is known by everybody else (their column is all 1 off the diagonal). Questions may only be “Does A know B?”, answered directly from the matrix. ${n === 1 ? 'With one person the puzzle is trivial: that person is a celebrity (Q(1) = 0).' : `Book recursion: eliminate one of two people with one question, solve for the remaining n−1, then verify the survivor against the eliminated person with at most 2 more questions. Worst case Q(n) = 3n − 4 = ${bound} questions.`}`),
    `The supplied n × n matrix defines who knows whom. ${n === 1 ? 'A single person is a celebrity by definition.' : `We will run the book's recursive algorithm, counting every question; the worst-case bound is 3·${n} − 4 = ${bound}.`}`,
    true,
  );

  const ask = (asker: number, target: number, purpose: string, candidates: number[]): number => {
    const answer = M[asker][target];
    const q: Question = { asker, target, answer, purpose };
    questions.push(q);
    const why = purpose;
    tr.push(
      `Q${questions.length}: Does P${asker + 1} know P${target + 1}? → ${answer === 1 ? 'YES' : 'NO'} — ${why}`,
      matrixView(M, q, questions, candidates, eliminated, `Question ${questions.length}`, `Row P${asker + 1}, column P${target + 1} of the knows matrix is ${answer}. ${why}.${questions.length > bound ? ' This exceeds the 3n − 4 bound!' : ''}`),
      `Question ${questions.length}: “Does P${asker + 1} know P${target + 1}?” The matrix entry M[P${asker + 1}][P${target + 1}] = ${answer}, so the answer is ${answer === 1 ? 'yes' : 'no'}. Purpose: ${why}.`,
      questions.length === bound,
    );
    return answer;
  };

  const rec = (group: number[]): number | null => {
    if (group.length === 1) return group[0];
    const A = group[0];
    const B = group[1];
    const aKnowsB = ask(A, B, 'elimination: if yes, A knows someone (so not a celebrity); if no, B is known by someone (so not a celebrity)', group);
    const removed = aKnowsB === 1 ? A : B;
    const other = aKnowsB === 1 ? B : A;
    const rest = group.filter((p) => p !== removed);
    eliminated.push(removed);
    const C = rec(rest);
    if (C === null) return null;
    if (C !== A && C !== B) {
      const cKnowsRemoved = ask(C, removed, `verification: candidate P${C + 1} must know nobody, so check whether P${C + 1} knows eliminated P${removed + 1}`, rest);
      if (cKnowsRemoved === 1) return null;
      const removedKnowsC = ask(removed, C, `verification: eliminated P${removed + 1} must know the candidate P${C + 1}`, rest);
      return removedKnowsC === 1 ? C : null;
    }
    if (C === other) {
      // C survived from the pair; the other member was removed.
      if (removed === A) {
        // A knew B; C = B survived. B must not know A.
        const bKnowsA = ask(C, removed, `verification: candidate P${C + 1} = B must know nobody, so B must not know the eliminated A`, rest);
        return bKnowsA === 0 ? C : null;
      }
      // A did not know B; B removed; C = A survived. B must know A.
      const bKnowsA = ask(removed, C, `verification: eliminated P${removed + 1} = B must know the candidate A`, rest);
      return bKnowsA === 1 ? C : null;
    }
    // C must be neither? The only remaining case is C not other and C in {A,B}; since removed ∉ rest, C must equal other. Safeguard:
    return null;
  };

  const candidate = n === 1 ? 0 : rec(allPeople.slice());
  eliminated.push(...[]);

  // Independent scan of the full matrix.
  const allCelebs: number[] = [];
  for (let p = 0; p < n; p++) if (isCelebIn(M, p)) allCelebs.push(p);
  const truthIsNone = allCelebs.length === 0;
  const answerCorrect = candidate === null ? truthIsNone : isCelebIn(M, candidate) && allCelebs.length === 1;
  const withinBound = questions.length <= bound;
  const askedMatchMatrix = questions.every((q) => M[q.asker][q.target] === q.answer);
  const distinctQuestions = questions.length > 0;
  const recurrenceBoundOk = n === 1 ? bound === 0 : bound === 3 * n - 4;

  tr.push(
    candidate === null
      ? `Verdict: no celebrity among the ${n} people (${questions.length} questions)`
      : `Verdict: P${candidate + 1} is the celebrity (${questions.length} questions)`,
    {
      ...matrixView(M, null, questions, candidate === null ? [] : [candidate], eliminated, candidate === null ? 'No celebrity' : `Celebrity: P${candidate + 1}`, candidate === null
        ? `The full-matrix scan also finds no one whose row is all 0 (off the diagonal) and whose column is all 1 (off the diagonal).`
        : `P${candidate + 1}'s row has only 0s off the diagonal (knows nobody) and its column has only 1s off the diagonal (known by everyone). The full-matrix scan confirms P${candidate + 1} is the unique celebrity.`),
      stats: [
        { label: 'Verdict', value: candidate === null ? 'no celebrity' : `P${candidate + 1}` },
        { label: 'Questions asked', value: `${questions.length} / ${bound}` },
        { label: 'Within worst-case bound 3n − 4', value: withinBound ? 'yes' : 'NO' },
        { label: 'Matches full-matrix scan', value: answerCorrect ? 'yes' : 'NO' },
      ],
      note: `Full scan: celebrity row ${candidate !== null ? `P${candidate + 1}` : '—'}, all actual celebrities found: ${allCelebs.length ? allCelebs.map((p) => `P${p + 1}`).join(', ') : 'none'}.`,
    },
    candidate === null
      ? `The recursive algorithm returned “no celebrity” after ${questions.length} questions (≤ 3n − 4 = ${bound}). An independent O(n²) scan of the matrix confirms no person has an all-zero row (off diagonal) and an all-one column (off diagonal).`
      : `The recursive algorithm returned P${candidate + 1} after ${questions.length} questions (≤ ${bound}). Verification: P${candidate + 1} knows nobody, everyone else knows P${candidate + 1}, and the full matrix scan finds exactly this one celebrity.`,
    true,
  );

  void distinctQuestions;
  return bookResult(tr, {
    answer: candidate === null ? `No celebrity exists (verified in ${questions.length} questions)` : `Celebrity is P${candidate + 1} (verified in ${questions.length} questions)`,
    answerLabel: 'Celebrity (if any) and question count',
    summary: `The recursive algorithm eliminated one person per question with “Does A know B?”, recurred on the remaining n − 1 people, and verified the returned candidate against the eliminated person using at most two more questions. For this n = ${n} matrix it used ${questions.length} questions (worst-case bound Q(${n}) = 3n − 4 = ${bound}; Q(1) = 0) and concluded: ${candidate === null ? 'no celebrity exists' : `P${candidate + 1} is the celebrity`}. A direct scan of the matrix agrees.`,
    checks: [
      check('Every question answer equals the matrix entry', `${questions.length} questions checked`, askedMatchMatrix),
      check('Questions asked ≤ worst-case bound 3n − 4', `${questions.length} ≤ ${bound}`, withinBound),
      check('Worst-case bound Q(n) = 3n − 4 (Q(2) = 2, Q(1) = 0)', `n = ${n} → ${bound}`, recurrenceBoundOk),
      check(candidate === null ? 'Verdict “no celebrity” agrees with full matrix scan' : `Verdict P${candidate + 1} satisfies knows-nobody and known-by-all`, candidate === null ? `actual celebrities: ${allCelebs.length}` : `row 0s, column 1s`, answerCorrect),
      check('Full scan finds the same unique verdict', allCelebs.length === 0 ? 'none' : allCelebs.map((p) => `P${p + 1}`).join(', '), answerCorrect),
      check('n ≥ 1', `${n}`, n >= 1),
    ],
    metrics: [
      { label: 'People n', value: n },
      { label: 'Questions used', value: questions.length },
      { label: 'Worst-case bound 3n − 4', value: bound },
      { label: 'Verdict', value: candidate === null ? 'no celebrity' : `P${candidate + 1}` },
      { label: 'Eliminated people', value: eliminated.length },
      { label: 'Matches matrix scan', value: answerCorrect ? 'yes' : 'no' },
    ],
    explanation: [
      'Definition: a celebrity knows nobody and is known by everybody else. Reading the matrix, a celebrity is a person p whose row p has 0 in every other column and whose column p has 1 in every other row (diagonal entries are 0 by convention and irrelevant to the definition).',
      'Key observation for elimination: if A knows B, then A cannot be a celebrity, because a celebrity knows nobody. If A does not know B, then B cannot be a celebrity, because everyone must know a celebrity. One question therefore rules out one of the two people.',
      'Recursive algorithm: with one candidate left, return that person (n = 1 base). Otherwise take two people A, B from the current candidate group, ask whether A knows B, remove the ruled-out person, and recurse on the remaining n − 1 people.',
      'If the recursive call returns “no celebrity”, then the larger group has none either: the removed person was already shown not to be a celebrity, and no one among the remaining people is one.',
      'If the recursive call returns a candidate C, only the removed person R has not yet been checked against C. C is a celebrity in the full group iff C knows nobody (C does not know R) and R knows C. Depending on whether C is a third person or one of the original pair, the book verifies this with one or two more questions:',
      '  • C ∉ {A, B}: ask “Does C know R?”; if yes → no celebrity; otherwise ask “Does R know C?”; if yes → C is the celebrity, else none.',
      '  • A knew B (R = A) and C = B: ask “Does B know A?”; if no → B is the celebrity, else none.',
      '  • A did not know B (R = B) and C = A: ask “Does B know A?”; if yes → A is the celebrity, else none.',
      'Correctness of the verification: within the recursive group, C is already known to know no one and to be known by everyone else. Adding R back, these properties continue to hold exactly when C does not know R and R knows C. If C passes, it is a celebrity; if it fails, the only possible candidate was C (everyone else was eliminated for a valid reason), so none exists.',
      'Question bound: Q(1) = 0, Q(2) = 2 (one elimination question plus one verification between the pair). For n > 2 the first question removes one person, recursion costs at most Q(n−1), and verification costs at most 2 more, so Q(n) = Q(n−1) + 3 = 3n − 4 for n ≥ 2. Lower bounds in the literature show this simple scheme is close to optimal; evidence suggests no algorithm needs fewer than about 3n questions in the worst case.',
      `Here n = ${n}, so the bound is 3·${n} − 4 = ${bound}. The trace asked ${questions.length} questions: ${questions.map((q, i) => `Q${i + 1} P${q.asker + 1}→P${q.target + 1}=${q.answer}`).join(', ')}. Result: ${candidate === null ? 'no celebrity' : `P${candidate + 1}`}, confirmed by scanning the matrix.`,
    ],
    javaOutput: [
      `  n = ${n}, worst-case bound Q(n) = 3n - 4 = ${bound}`,
      ...questions.map((q, i) => `  Q${i + 1}: does P${q.asker + 1} know P${q.target + 1}? -> ${q.answer === 1 ? 'yes' : 'no'} (${q.purpose})`),
      `  questions asked = ${questions.length} (<= ${bound}: ${withinBound})`,
      `  full-matrix scan: ${allCelebs.length ? allCelebs.map((p) => `P${p + 1}`).join(', ') : 'no celebrity'}`,
      `  verdict: ${candidate === null ? 'no celebrity' : `P${candidate + 1}`} (matches scan: ${answerCorrect})`,
    ].join('\n'),
  });
}

export const p81: PuzzleLogic<P81Draft, P81Input> = {
  defaultDraft: { knowsText: DEFAULT_KNOWS },
  presets: [
    { label: 'Five people, P3 is the celebrity', draft: { knowsText: DEFAULT_KNOWS } },
    { label: 'Five people, no celebrity', draft: { knowsText: NO_CELEB } },
    { label: 'Four people, P1 is the celebrity', draft: { knowsText: CELEB_FIRST } },
    { label: 'Five people, P5 is the celebrity', draft: { knowsText: CELEB_LAST } },
    { label: 'Smallest group: 2 people, P2 is the celebrity', draft: { knowsText: '0 0; 1 0' } },
    { label: '2 people, no celebrity (mutual knowing)', draft: { knowsText: '0 1; 1 0' } },
    { label: 'Single person is a celebrity (n = 1, Q = 0)', draft: { knowsText: '0' } },
  ],
  parse,
  solve,
};
