// Puzzle 19 — Page Numbering
// Java: Assignment3Puzzles.solvePageNumbering()
// Original:
//   int targetDigits = 1578;
//   if (targetDigits <= 9)            pages = targetDigits;
//   else if (targetDigits <= 189)     pages = 9 + (targetDigits - 9) / 2;
//   else if (targetDigits <= 2889) { rem = targetDigits - 189;
//                                     if (rem % 3 != 0) throw ArithmeticException("Non-exact page digit count.");
//                                     pages = 99 + rem / 3; }
//   else throw IllegalArgumentException("Supported range: 1-2889 digits.");
//   verify: sum of digits of pages 1..pages.
// Translation notes: same ranges, integer division, exceptions and verification loop.
//  - Integer division in the 10..189 branch is preserved (Java truncates). For parity
//    mismatches this can return a page count whose digit total is less than the target
//    (e.g. 10 digits -> 9 pages -> 9 digits); the verification loop exposes that, as in Java.
//  - The ArithmeticException / IllegalArgumentException cases are surfaced as user-facing
//    input errors with the original messages.
import { InputError, TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P19Draft = { digitsText: string };
export type P19Input = { digits: number };

type P19State = {
  phase: 'init' | 'range' | 'verify' | 'done';
  digits: number;
  pages: number;
  rangeLabel?: string;
  formula?: string;
  page?: number;
  added?: number;
  verified?: number;
  match?: boolean;
};

function parse(draft: P19Draft): P19Input {
  const raw = (draft.digitsText ?? '').trim();
  if (raw === '') throw new InputError('Enter the total number of digits used to number the pages.');
  if (!/^\d+$/.test(raw)) throw new InputError('Enter a positive whole number of digits (e.g. 1578).');
  const digits = Number(raw);
  if (digits < 1) throw new InputError('Total digits must be at least 1.');
  if (digits > 2889) throw new InputError('IllegalArgumentException: Supported range: 1-2889 digits.');
  if (digits > 189) {
    const rem = digits - 189;
    if (rem % 3 !== 0) {
      throw new InputError(
        `ArithmeticException: Non-exact page digit count. After page 99 every page adds 3 digits, so (${digits} − 189) = ${rem} must be divisible by 3.`,
      );
    }
  }
  return { digits };
}

function solve(input: P19Input): SolveOutput {
  const targetDigits = input.digits;
  const tr = new TraceCollector();

  tr.push(
    'Target digit total',
    { phase: 'init', digits: targetDigits, pages: 0 },
    { detail: `The page numbers are 1, 2, 3, … printed consecutively. We know they use ${targetDigits} digits in total and must find the last page number.` },
  );

  let pages: number;
  let rangeLabel: string;
  let formula: string;
  if (targetDigits <= 9) {
    pages = targetDigits;
    rangeLabel = '1-digit pages only (pages 1–9)';
    formula = `pages = targetDigits = ${targetDigits}`;
  } else if (targetDigits <= 189) {
    pages = 9 + Math.trunc((targetDigits - 9) / 2); // exact Java: 9 + (targetDigits - 9) / 2
    rangeLabel = '2-digit pages (10–99)';
    formula = `pages = 9 + (${targetDigits} − 9) / 2 = 9 + ${Math.trunc((targetDigits - 9) / 2)} = ${pages}`;
  } else {
    const rem = targetDigits - 189;
    // rem % 3 === 0 is guaranteed by parse()
    pages = 99 + rem / 3;
    rangeLabel = '3-digit pages (100–999)';
    formula = `pages = 99 + (${targetDigits} − 189) / 3 = 99 + ${rem / 3} = ${pages}`;
  }

  tr.push(
    `Find the digit-length range: ${rangeLabel}`,
    { phase: 'range', digits: targetDigits, pages, rangeLabel, formula },
    {
      detail: `${formula}. Digit counts per range: 1–9 → 9 digits; 10–99 → 180 digits (189 total); 100–999 → 2700 digits (2889 total).`,
      important: true,
    },
  );

  let verify = 0;
  for (let i = 1; i <= pages; i++) {
    const added = String(i).length;
    verify += added;
    tr.push(
      `Verify page ${i}: +${added} digit${added === 1 ? '' : 's'} → ${verify}`,
      { phase: 'verify', digits: targetDigits, pages, page: i, added, verified: verify, rangeLabel, formula },
      { detail: `Page ${i} is written with ${added} digit${added === 1 ? '' : 's'}. Running digit total: ${verify}.` },
    );
  }

  const match = verify === targetDigits;
  tr.push(
    `Verified digit count: ${verify} ${match ? '=' : '≠'} ${targetDigits}`,
    { phase: 'done', digits: targetDigits, pages, verified: verify, match, rangeLabel, formula },
    {
      detail: match
        ? `Numbering pages 1..${pages} uses exactly ${verify} digits, matching the target.`
        : `Source quirk: the 2-digit branch uses integer division without a remainder check, so ${targetDigits} digits yields ${pages} pages using only ${verify} digits. The Java verify loop would print the same mismatch.`,
      important: true,
    },
  );

  const javaOutput = `  Total digits: ${targetDigits} -> Pages: ${pages} (verified: ${verify})`;

  const frames = tr.finish();
  return {
    ...frames,
    answer: `${pages} pages`,
    answerLabel: 'Last page number',
    summary: match
      ? `Pages 1–${pages} use exactly ${targetDigits} digits: ${formula.replace(/^pages = /, '')}. The verification loop confirms the count.`
      : `${formula} gives ${pages} pages, but pages 1–${pages} use only ${verify} digits. The target ${targetDigits} is not an exact digit count for this range; the original formula floors the division and the verify loop exposes the mismatch.`,
    checks: [
      { label: 'Verified digit total = target', value: `${verify} = ${targetDigits}`, ok: match },
      { label: 'Range formula', value: formula, ok: true },
      { label: 'Pages returned by Java formula', value: `${pages}`, ok: true },
    ],
    metrics: [
      { label: 'Target digits', value: targetDigits },
      { label: 'Pages', value: pages },
      { label: 'Verified digits', value: verify },
      { label: 'Range', value: rangeLabel },
    ],
    explanation: [
      'Count how many digits each block of page numbers consumes: pages 1–9 use 9 digits; pages 10–99 add 90 × 2 = 180 digits (189 total); pages 100–999 add 900 × 3 = 2700 digits (2889 total).',
      'To invert the count, locate the range containing the target digit total, subtract the digits used by all earlier ranges, then divide by the number of digits per page in the current range.',
      `For ${targetDigits} digits the target lies in the "${rangeLabel}" range: ${formula}.`,
      'Verification: the program then loops through pages 1..pages and adds String.valueOf(i).length() for every page. It reproduces the target exactly: ' + verify + ' digits.',
      'Source note: the 10–189 branch computes 9 + (target − 9) / 2 with integer division but no remainder check. When (target − 9) is odd (for example 10 digits), it returns a page count whose digit total is one less than the target (9 pages → 9 digits). The code is preserved as-is; the "Verified digits" check flags this case instead of hiding it. For targets 190–2889 the original throws ArithmeticException when (target − 189) is not divisible by 3, and for targets above 2889 it throws IllegalArgumentException — both errors are reproduced in the input panel.',
    ],
    javaOutput,
  };
}

export const p19: PuzzleLogic<P19Draft, P19Input> = {
  defaultDraft: { digitsText: '1578' },
  presets: [
    { label: 'Java default (1578 digits)', draft: { digitsText: '1578' } },
    { label: 'Exactly 189 digits', draft: { digitsText: '189' } },
    { label: 'Maximum (2889 → 999 pages)', draft: { digitsText: '2889' } },
    { label: '2-digit rounding quirk (10 digits)', draft: { digitsText: '10' } },
  ],
  parse,
  solve,
};
