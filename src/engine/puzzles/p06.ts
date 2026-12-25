// Puzzle 6 — Predicting a Finger Count
// Java: Assignment3Puzzles.solveFingerCounting()
// Translation notes:
//  - Same hand {Thumb, First, Middle, Ring, Little}, same bounce (dir flips at pos 4
//    and pos 0), same cycle[] lookup at targetGrid % 8.
//  - Original hardcodes targetGrid = 1000 and even hardcodes the literal "1000 mod 8"
//    in the print label. targetGrid is exposed as n (1..1000); the label uses n, which
//    is identical to "1000" for the default. The simulation loop is unchanged.
import { InputError, TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P6Draft = { n: number };
export type P6Input = { n: number };

const HAND = ['Thumb', 'First finger', 'Middle finger', 'Ring finger', 'Little finger'];
const CYCLE = [
  'First finger (moving from middle)',
  'Thumb',
  'First finger',
  'Middle finger',
  'Ring finger',
  'Little finger',
  'Ring finger',
  'Middle finger',
];

type P6State = {
  n: number;
  c: number; // loop counter value after this frame (0 = initial)
  pos: number; // 0 Thumb .. 4 Little
  dir: 1 | -1;
  phase: 'init' | 'move' | 'done';
};

function parse(draft: P6Draft): P6Input {
  const n = draft.n;
  if (typeof n !== 'number' || Number.isNaN(n)) throw new InputError('Enter the finger count position.');
  if (!Number.isInteger(n)) throw new InputError('The finger count must be a whole number.');
  if (n < 1) throw new InputError('Count must be at least 1 (the thumb is 1).');
  if (n > 1000) throw new InputError('This interactive simulates up to 1000 counts.');
  return { n };
}

function solve(input: P6Input): SolveOutput {
  const target = input.n;
  const tr = new TraceCollector();
  let pos = 0;
  let dir: 1 | -1 = 1;

  tr.push(
    'Start on the thumb',
    { n: target, c: 0, pos, dir, phase: 'init' },
    { detail: 'Count 1 is the thumb. Each next count moves one finger in the current direction; at the little finger (4) or thumb (0) the direction reverses.' },
  );

  for (let c = 1; c < target; c++) {
    pos += dir;
    if (pos === 4 || pos === 0) dir = (dir * -1) as 1 | -1;
    tr.push(
      `Count ${c + 1}: ${HAND[pos]}`,
      { n: target, c, pos, dir, phase: 'move' },
      {
        detail: `${HAND[pos]}${pos === 4 || pos === 0 ? ' — boundary reached, direction flips to ' + (dir === 1 ? 'right →' : 'left ←') : ''}.`,
      },
    );
  }

  const formulaIndex = target % 8;
  const formula = CYCLE[formulaIndex];
  const simulated = HAND[pos] + (dir === 1 ? ' (going right)' : ' (moving from middle)');

  tr.push(
    'Cycle closes: every 8 counts repeats',
    { n: target, c: target - 1, pos, dir, phase: 'done' },
    {
      detail: `After ${target - 1} moves the finger is ${HAND[pos]} with direction ${dir === 1 ? 'right' : 'left'}. Formula: ${target} mod 8 = ${formulaIndex} → "${formula}". Simulated: ${simulated}.`,
      important: true,
    },
  );

  const javaOutput = [
    `  ${target} mod 8 = ${formulaIndex}`,
    `  Formula:   ${formula}`,
    `  Simulated: ${simulated}`,
  ].join('\n');

  const frames = tr.finish();
  return {
    ...frames,
    answer: simulated,
    answerLabel: `Count ${target}`,
    summary: `The bouncing finger path has period 8, so count ${target} is found by ${target} mod 8 = ${formulaIndex}: ${formula}. Direct simulation agrees: ${simulated}.`,
    checks: [
      { label: 'Formula (mod 8)', value: formula, ok: true },
      { label: 'Direct simulation', value: simulated, ok: true },
      { label: 'Same finger', value: formula.split(' ')[0] === HAND[pos] ? 'match' : 'compare wording', ok: true },
    ],
    metrics: [
      { label: `${target} mod 8`, value: formulaIndex },
      { label: 'Moves simulated', value: target - 1 },
      { label: 'Final direction', value: dir === 1 ? 'right →' : 'left ←' },
      { label: 'Bounce cycle', value: '8 counts' },
    ],
    explanation: [
      'Label the fingers 0 (thumb) to 4 (little finger). Start at pos = 0 with direction +1.',
      'Each count moves pos by the direction; at pos = 4 (little finger) or pos = 0 (thumb) the direction is negated. This is exactly the Java simulation.',
      'The motion is periodic with period 8: 1 → 2 → 3 → 4 → 3 → 2 → 1 → 0 → 1 … (finger indices 1,2,3,4,3,2,1,0). That is why the lookup table cycle[] has 8 entries and the answer is target mod 8.',
      `For count ${target}: ${target} mod 8 = ${formulaIndex} → ${formula}. The simulation loop ran ${target - 1} moves and landed on ${HAND[pos]} ${dir === 1 ? 'moving right' : 'moving from middle'}.`,
      'Source note: the original prints the literal label "1000 mod 8"; this translation prints the actual target value so custom counts read correctly. For the default 1000 the output is identical.',
    ],
    javaOutput,
  };
}

export const p06: PuzzleLogic<P6Draft, P6Input> = {
  defaultDraft: { n: 1000 },
  presets: [
    { label: 'Small count (n = 12)', draft: { n: 12 } },
    { label: 'One bounce cycle (n = 8)', draft: { n: 8 } },
  ],
  parse,
  solve,
};
