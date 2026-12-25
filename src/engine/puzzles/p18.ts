// Puzzle 18 — A Corner-to-Corner Journey
// Java: Assignment3Puzzles.solveKnightsJourney()
// Original:
//   int startColor = (0 + 0) % 2;
//   int endColor = (7 + 7) % 2;
//   int movesNeeded = 8 * 8 - 1;
//   int requiredColor = (startColor + movesNeeded) % 2;
//   print Moves, colors; Answer = endColor == requiredColor ? POSSIBLE : IMPOSSIBLE.
// Translation notes: fixed 8x8 board, same formulas; the trace simply exposes each
// computed quantity. No inputs: the Java logic is tied to the 8x8 chessboard.
import { TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P18Draft = Record<string, never>;
export type P18Input = Record<string, never>;

export type P18State = {
  phase: 'init' | 'start' | 'end' | 'moves' | 'required' | 'compare' | 'done';
  boardSize: number;
  start: [number, number];
  end: [number, number];
  startColor: number;
  endColor: number;
  movesNeeded: number;
  requiredColor: number;
  possible: boolean;
  visitedSquares?: number;
};

function solve(): SolveOutput {
  const tr = new TraceCollector();
  const boardSize = 8;
  const start: [number, number] = [0, 0];
  const end: [number, number] = [7, 7];
  const startColor = (start[0] + start[1]) % 2; // 0
  const endColor = (end[0] + end[1]) % 2; // 0
  const movesNeeded = 8 * 8 - 1; // 63
  const requiredColor = (startColor + movesNeeded) % 2; // 1
  const possible = endColor === requiredColor;

  const mk = (phase: P18State['phase'], extra?: Partial<P18State>): P18State => ({
    phase,
    boardSize,
    start,
    end,
    startColor,
    endColor,
    movesNeeded,
    requiredColor,
    possible,
    ...extra,
  });

  tr.push(
    '8 × 8 board, knight starts in one corner',
    mk('init'),
    { detail: `A knight tour must visit all 64 squares exactly once. Start at (0,0), top-left corner; the target is the diagonally opposite corner (7,7). That takes 64 − 1 = 63 moves.` },
  );

  tr.push(
    `Start square colour = (0 + 0) mod 2 = ${startColor}`,
    mk('start'),
    { detail: 'Colour every square by (row + column) mod 2, like a chessboard. The starting corner is colour 0.' },
  );

  tr.push(
    `End square colour = (7 + 7) mod 2 = ${endColor}`,
    mk('end'),
    { detail: 'The opposite corner (7,7) also has colour 0 because 7 + 7 = 14 is even. On an even-sized board, opposite corners share a colour.' },
  );

  tr.push(
    `Moves needed = 64 − 1 = ${movesNeeded} (odd)`,
    mk('moves'),
    { detail: 'To visit the other 63 squares, starting square not counted, requires exactly 63 moves — an odd number.' },
  );

  tr.push(
    `After 63 moves the colour must be (${startColor} + ${movesNeeded}) mod 2 = ${requiredColor}`,
    mk('required'),
    { detail: 'A knight always changes square colour on every move (it moves 2+1, an odd total, so (r+c) parity flips). After an odd number of moves the colour is opposite to the starting colour.' },
  );

  tr.push(
    `Compare: end colour ${endColor} vs required colour ${requiredColor} → ${possible ? 'POSSIBLE' : 'IMPOSSIBLE'}`,
    mk('compare'),
    { detail: `The target square has colour ${endColor}, but the knight must land on colour ${requiredColor} after 63 moves. ${possible ? 'They match.' : 'They do not match, so no such tour exists.'}`, important: true },
  );

  tr.push(
    'Answer: IMPOSSIBLE',
    mk('done'),
    { detail: 'The parity invariant rules out a corner-to-corner knight\'s tour on the 8 × 8 board. This is exactly the check performed by the Java method.', important: true },
  );

  const javaOutput = [
    `  Moves: ${movesNeeded} (${movesNeeded % 2 === 1 ? 'odd' : 'even'}) | Start color: ${startColor} | End color: ${endColor} | Required: ${requiredColor}`,
    `  Answer: ${possible ? 'POSSIBLE' : 'IMPOSSIBLE'}`,
  ].join('\n');

  const frames = tr.finish();
  return {
    ...frames,
    answer: possible ? 'POSSIBLE' : 'IMPOSSIBLE',
    answerLabel: 'Corner-to-corner closed knight tour?',
    summary: `A knight changes colour on every move. After ${movesNeeded} moves from a colour-${startColor} corner it must be on colour ${requiredColor}, but the opposite corner is colour ${endColor}. Hence the tour is ${possible ? 'possible' : 'impossible'}.`,
    checks: [
      { label: 'Knight flips colour every move', value: 'parity (r+c) changes each move', ok: true },
      { label: '63 moves is odd', value: `${movesNeeded} odd`, ok: movesNeeded % 2 === 1 },
      { label: 'Required colour after 63 moves', value: `${requiredColor}`, ok: requiredColor === (startColor + movesNeeded) % 2 },
      { label: 'End colour matches required', value: `${endColor} = ${requiredColor}?`, ok: possible },
    ],
    metrics: [
      { label: 'Board', value: '8 × 8' },
      { label: 'Squares', value: 64 },
      { label: 'Moves', value: movesNeeded },
      { label: 'Start / end colour', value: `${startColor} / ${endColor}` },
      { label: 'Required colour', value: requiredColor },
    ],
    explanation: [
      'Colour the board like a chessboard: square (r, c) has colour (r + c) mod 2. Starting corner (0,0) and opposite corner (7,7) both have colour 0.',
      'A knight move changes one coordinate by 2 and the other by 1, so r + c changes by 3 or 1 — always odd. Therefore each knight move flips the colour of the square it stands on.',
      'A tour that starts on one corner, visits all 64 squares once and ends on another square uses exactly 63 moves (odd). An odd number of colour flips takes the knight from colour 0 to colour 1.',
      'The diagonally opposite corner (7,7) has colour 0, not colour 1. The invariant (required colour = end colour) fails, so a closed corner-to-corner knight tour on the 8×8 board is impossible.',
      'This is the complete computation of the Java method: it compares endColor with (startColor + movesNeeded) % 2 and prints IMPOSSIBLE.',
    ],
    javaOutput,
  };
}

export const p18: PuzzleLogic<P18Draft, P18Input> = {
  defaultDraft: {},
  parse: () => ({}),
  solve,
};
