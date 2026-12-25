// Book puzzle 50 — Last Ball
// Reference: Algorithmic Puzzles (Levitin & Levitin), puzzle 50.
// In the bag: `black` black balls and `white` white balls. Repeatedly remove any
// two balls: two of the same colour are replaced by one black ball; two of
// different colours are replaced by one white ball (the white is put back).
// The app simulates the book's invariant-preserving draw order: pair black with
// black while possible, otherwise pair white with white, otherwise black with white.
import { InputError, type PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P50Draft = { black: number; white: number };
export type P50Input = { black: number; white: number };

function parse(draft: P50Draft): P50Input {
  const black = reqInt(draft.black, 'black balls', 0, 40);
  const white = reqInt(draft.white, 'white balls', 0, 40);
  if (black + white < 1) throw new InputError('The bag needs at least one ball.');
  return { black, white };
}

function bag(black: number, white: number, step: number, note: string): ViewSpec {
  const items = [
    ...Array.from({ length: black }, () => ({ text: 'B', tone: 'muted' as const })),
    ...Array.from({ length: white }, () => ({ text: 'W', tone: 'acid' as const })),
  ];
  return {
    kind: 'tokens',
    label: `Bag · ${black + white} ball${black + white === 1 ? '' : 's'} left`,
    items,
    columns: 12,
    stats: [
      { label: 'Black', value: black },
      { label: 'White', value: white },
      { label: 'Total', value: black + white },
      { label: 'Draws', value: step },
    ],
    note,
  };
}

function solve(input: P50Input) {
  const tr = new BookTrace();
  let b = input.black;
  let w = input.white;
  const initialWhite = w;
  let step = 1;
  let draws = 0;
  tr.push(
    'Initial bag',
    bag(b, w, 0, 'B = black ball, W = white ball. Pair same colours → put back one black ball. Pair different colours → put back the white ball (the black one is discarded).'),
    `Start with ${b} black and ${w} white balls. White parity is the invariant: same-colour draws remove 0 or 2 whites; a mixed draw removes 1 white and puts 1 white back.`,
  );

  while (b + w > 1) {
    let title: string;
    let detail: string;
    let note: string;
    if (b >= 2) {
      b -= 1;
      draws++;
      title = `Draw B + B → put back B`;
      detail = `Two black balls are replaced by one black ball: black ${b + 2} → ${b + 1}, white stays ${w}. White parity unchanged (${w % 2}).`;
      note = 'BB → B removes one black ball.';
    } else if (w >= 2) {
      b += 1;
      w -= 2;
      draws++;
      title = `Draw W + W → put back B`;
      detail = `Two white balls are replaced by one black ball: white ${w + 2} → ${w}, black ${b - 1} → ${b}. White parity unchanged (${w % 2}).`;
      note = 'WW → B removes two whites and adds one black. White count changes by 2, so its parity is preserved.';
    } else {
      // exactly one black and one white
      b -= 1;
      draws++;
      title = `Draw B + W → put back W`;
      detail = `Different colours: the white ball is put back and the black ball is discarded. White stays ${w}, black ${b + 1} → ${b}.`;
      note = 'BW → W removes the only black ball; the white count does not change.';
    }
    step++;
    tr.push(title, bag(b, w, draws, note), detail, b + w === 1);
  }

  const last = b === 1 ? 'Black' : 'White';
  const evenWhites = initialWhite % 2 === 0;
  tr.push(
    `One ball left: ${last}`,
    {
      kind: 'numbers',
      label: 'Last ball',
      items: [
        { value: last, label: 'colour of the final ball', tone: last === 'Black' ? 'muted' : 'acid' },
        { value: initialWhite, label: 'initial white balls' },
        { value: initialWhite % 2 === 0 ? 'even' : 'odd', label: 'parity of white count' },
      ],
      stats: [
        { label: 'Final ball', value: last },
        { label: 'Draws made', value: draws },
        { label: 'Last ball black iff white is even', value: evenWhites ? 'yes' : 'no' },
      ],
      note: `The final ball is ${last} because the initial number of white balls (${initialWhite}) is ${evenWhites ? 'even' : 'odd'}.`,
    },
    `The process stops with one ball. Parity of the number of white balls never changes, and the final position is "1 white ball" (odd) or "0 white balls" (even).`,
    true,
  );

  const okLast = (last === 'White') === (initialWhite % 2 === 1);
  const totalBefore = input.black + input.white;
  return bookResult(tr, {
    answer: `${last} — the last ball is ${last.toLowerCase()}`,
    answerLabel: 'Colour of the last ball',
    summary: `Each draw preserves the parity of the number of white balls. With ${initialWhite} white ball${initialWhite === 1 ? '' : 's'} (${evenWhites ? 'even' : 'odd'}), the last remaining ball must be ${last.toLowerCase()}.`,
    checks: [
      check('Exactly one ball remains', `${b + w}`, b + w === 1),
      check('White-ball parity is preserved by every draw', `${initialWhite % 2} → ${w % 2}`, initialWhite % 2 === w % 2),
      check('Final colour agrees with the parity rule', `${last} (white count ${initialWhite} is ${evenWhites ? 'even' : 'odd'})`, okLast),
      check('Number of draws performed', `${draws} of ${totalBefore - 1}`, draws === totalBefore - 1),
    ],
    metrics: [
      { label: 'Initial balls', value: totalBefore },
      { label: 'Initial white balls', value: initialWhite },
      { label: 'Draws performed', value: draws },
      { label: 'Last ball', value: last },
    ],
    explanation: [
      'Look at the parity (odd/even) of the number of white balls, not at the exact counts.',
      'Draw BB → put B: no white ball is touched, so the white count is unchanged.',
      'Draw WW → put B: two white balls leave, so the white count drops by 2 — still the same parity.',
      'Draw BW → put W: one white leaves and one white returns, so the white count is unchanged.',
      'The game always ends with a single ball. If that ball is white the final white count is 1 (odd); if it is black the final white count is 0 (even). Since the parity never changes, the last ball is white exactly when the bag started with an odd number of white balls.',
      `Here the bag starts with ${initialWhite} white ball${initialWhite === 1 ? '' : 's'} (${evenWhites ? 'even' : 'odd'}), so the final ball is ${last.toLowerCase()}. The actual sequence of draws does not matter — any legal play gives the same colour.`,
    ],
    javaOutput: [
      `  Start: ${input.black} black, ${input.white} white`,
      `  Draw order: pairs BB first, then WW, then BW`,
      `  Draws performed: ${draws}`,
      `  Last ball: ${last} (white count ${initialWhite} is ${evenWhites ? 'even' : 'odd'})`,
    ].join('\n'),
  });
}

export const p50: PuzzleLogic<P50Draft, P50Input> = {
  defaultDraft: { black: 20, white: 16 },
  presets: [
    { label: 'Book default (20 black, 16 white)', draft: { black: 20, white: 16 } },
    { label: 'Odd whites (20 black, 15 white)', draft: { black: 20, white: 15 } },
    { label: 'One of each (1 black, 1 white)', draft: { black: 1, white: 1 } },
    { label: 'All black (5 black, 0 white)', draft: { black: 5, white: 0 } },
    { label: 'All white (0 black, 5 white)', draft: { black: 0, white: 5 } },
  ],
  parse,
  solve,
};
