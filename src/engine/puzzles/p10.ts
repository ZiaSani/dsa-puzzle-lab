// Puzzle 10 — A Fake Among Eight Coins
// Java: Assignment3Puzzles.solveFakeCoinSearch() + findLighterAmongEight(int[] w)
// Translation notes:
//  - weights[8] filled with 10, fake index set to 9 (lighter). findLighterAmongEight
//    is mirrored branch-for-branch:
//      left = w0+w1+w2; right = w3+w4+w5;
//      if (left == right) -> fake is coin 7 or 8 (lighter of w6, w7), 2 weighings
//      base = left < right ? 0 : 3
//      if (w[base] == w[base+1]) -> base+2
//      else lighter of base / base+1 ; 2 weighings
//  - The Java loop tests every fake position 0..7. The UI can test all 8 (default,
//    identical to Java) or isolate one fake position.
//  - weighings are counted per run; a second weighing is always needed (2 weighings).
import { InputError, TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P10Draft = { mode: 'all' | 'single'; fake: number };
export type P10Input = { mode: 'all' | 'single'; fake: number };

export type P10Run = { fake: number; found: number; weighings: number };

type P10State = {
  mode: 'all' | 'single';
  phase: 'init' | 'weigh' | 'summary';
  fakeIndex: number; // 0-based position currently being tested
  weights: number[];
  weighingNo: number;
  left: number[];
  right: number[];
  outcome: 'left' | 'right' | 'equal' | null;
  found: number | null;
  weighingsUsed: number;
  runs: P10Run[];
  maxWeighings: number;
};

function parse(draft: P10Draft): P10Input {
  if (draft.mode !== 'all' && draft.mode !== 'single') throw new InputError('Choose whether to test all 8 positions or one specific fake coin.');
  const fake = draft.fake;
  if (draft.mode === 'single') {
    if (typeof fake !== 'number' || !Number.isInteger(fake) || fake < 1 || fake > 8) {
      throw new InputError('The fake coin position must be a whole number from 1 to 8.');
    }
  }
  return { mode: draft.mode, fake: draft.mode === 'single' ? fake : 1 };
}

function weigh(left: number[], right: number[], weights: number[]): 'left' | 'right' | 'equal' {
  const l = left.reduce((sum, i) => sum + weights[i], 0);
  const r = right.reduce((sum, i) => sum + weights[i], 0);
  return l < r ? 'left' : l > r ? 'right' : 'equal';
}

function solve(input: P10Input): SolveOutput {
  const tr = new TraceCollector();
  const mode = input.mode;
  const fakes = mode === 'all' ? [0, 1, 2, 3, 4, 5, 6, 7] : [input.fake - 1];
  const completedRuns: P10Run[] = [];
  let maxWeighings = 0;
  let runCounter = 0;

  tr.push(
    'Decision tree setup',
    {
      mode,
      phase: 'init',
      fakeIndex: fakes[0],
      weights: new Array(8).fill(10),
      weighingNo: 0,
      left: [],
      right: [],
      outcome: null,
      found: null,
      weighingsUsed: 0,
      runs: [],
      maxWeighings: 0,
    },
    {
      detail:
        mode === 'all'
          ? 'For each of the 8 possible fake positions, build weights (10g genuine, 9g fake) and run findLighterAmongEight(weights).'
          : `Build weights with coin #${input.fake} set to 9g (fake, lighter) and the other seven at 10g, then run findLighterAmongEight(weights).`,
    },
  );

  for (const fake of fakes) {
    const weights = new Array(8).fill(10);
    weights[fake] = 9;
    runCounter++;

    // --- Weighing 1: coins 1,2,3 vs 4,5,6 ---
    const left1 = [0, 1, 2];
    const right1 = [3, 4, 5];
    const outcome1 = weigh(left1, right1, weights);
    tr.push(
      `Test fake #${fake + 1} · Weighing 1: coins 1,2,3 vs 4,5,6`,
      {
        mode,
        phase: 'weigh',
        fakeIndex: fake,
        weights: [...weights],
        weighingNo: 1,
        left: left1,
        right: right1,
        outcome: outcome1,
        found: null,
        weighingsUsed: 1,
        runs: completedRuns.map((r) => ({ ...r })),
        maxWeighings,
      },
      {
        detail:
          outcome1 === 'equal'
            ? 'The pans balance, so coins 1–6 are all genuine. The fake is coin #7 or #8.'
            : `The ${outcome1} pan is lighter, so the fake is among coins #${(outcome1 === 'left' ? 1 : 4)}–#${(outcome1 === 'left' ? 3 : 6)} (weighing 2 compares two of them).`,
      },
    );

    // --- Weighing 2: branch exactly as the Java helper ---
    let left2: number[];
    let right2: number[];
    let found: number;
    if (outcome1 === 'equal') {
      left2 = [6];
      right2 = [7];
      found = weights[6] < weights[7] ? 6 : 7;
    } else {
      const base = outcome1 === 'left' ? 0 : 3;
      left2 = [base];
      right2 = [base + 1];
      if (weights[base] === weights[base + 1]) found = base + 2;
      else found = weights[base] < weights[base + 1] ? base : base + 1;
    }
    const outcome2 = weigh(left2, right2, weights);
    const weighingsUsed = 2; // both branches of findLighterAmongEight return 2
    completedRuns.push({ fake, found, weighings: weighingsUsed });
    maxWeighings = Math.max(maxWeighings, weighingsUsed);

    tr.push(
      `Test fake #${fake + 1} · Weighing 2: coin ${left2[0] + 1} vs coin ${right2[0] + 1} → found #${found + 1}`,
      {
        mode,
        phase: 'weigh',
        fakeIndex: fake,
        weights: [...weights],
        weighingNo: 2,
        left: left2,
        right: right2,
        outcome: outcome2,
        found,
        weighingsUsed,
        runs: completedRuns.map((r) => ({ ...r })),
        maxWeighings,
      },
      {
        detail:
          outcome2 === 'equal'
            ? `Coins #${left2[0] + 1} and #${right2[0] + 1} weigh the same, so the remaining candidate #${found + 1} is the fake. Returned after 2 weighings.`
            : `Coin #${(outcome2 === 'left' ? left2[0] : right2[0]) + 1} is lighter, so it is the fake. Returned after 2 weighings.`,
        important: true,
      },
    );
  }

  tr.push(
    maxWeighings === 2 ? 'Worst case: 2 weighings' : `Worst case: ${maxWeighings} weighings`,
    {
      mode,
      phase: 'summary',
      fakeIndex: completedRuns[completedRuns.length - 1].fake,
      weights: new Array(8).fill(10),
      weighingNo: 2,
      left: [],
      right: [],
      outcome: null,
      found: completedRuns[completedRuns.length - 1].found,
      weighingsUsed: maxWeighings,
      runs: completedRuns.map((r) => ({ ...r })),
      maxWeighings,
    },
    {
      detail: `${runCounter} run${runCounter === 1 ? '' : 's'}: every fake position was found in ${maxWeighings} weighings. Minimum guaranteed weighings = ${maxWeighings}.`,
      important: true,
    },
  );

  const javaOutput =
    mode === 'all'
      ? [
          ...completedRuns.map((r) => `  Fake #${r.fake + 1} -> found #${r.found + 1} in ${r.weighings} weighings`),
          `Minimum guaranteed weighings: ${maxWeighings}`,
        ].join('\n')
      : [
          `  Fake #${completedRuns[0].fake + 1} -> found #${completedRuns[0].found + 1} in ${completedRuns[0].weighings} weighings`,
          `Minimum guaranteed weighings: ${maxWeighings}`,
        ].join('\n');

  const allCorrect = completedRuns.every((r) => r.found === r.fake);
  const single = completedRuns[0];
  const frames = tr.finish();

  return {
    ...frames,
    answer:
      mode === 'all'
        ? `2 weighings identify any fake among 8 coins`
        : `Fake coin #${single.fake + 1} found in ${single.weighings} weighings`,
    answerLabel: mode === 'all' ? 'Minimum guaranteed weighings' : `Testing coin #${single.fake + 1}`,
    summary:
      mode === 'all'
        ? 'All 8 possible lighter-coin positions are identified in 2 weighings. 3² = 9 outcomes cover the 8 cases, so 2 is both sufficient and necessary.'
        : `With coin #${single.fake + 1} lighter, the two-weighing decision tree returns coin #${single.found + 1}.`,
    checks: [
      { label: 'Found coin = actual fake (every run)', value: `${completedRuns.filter((r) => r.found === r.fake).length} / ${completedRuns.length}`, ok: allCorrect },
      { label: 'Weighings per run', value: `${maxWeighings}`, ok: maxWeighings === 2 },
      { label: 'Outcome capacity 3² ≥ 8', value: '9 ≥ 8', ok: 9 >= 8 },
    ],
    metrics: [
      { label: 'Worst-case weighings', value: maxWeighings },
      { label: 'Runs executed', value: runCounter },
      { label: 'Coins', value: 8 },
      { label: 'Candidates ruled out per weighing', value: '3-way split' },
    ],
    explanation: [
      'One weighing has three outcomes: left lighter, right lighter, or balanced. Two weighings give at most 3² = 9 outcome sequences, enough for 8 possibilities; one weighing gives only 3 < 8, so 2 is the minimum.',
      'Weighing 1 puts coins 1,2,3 against 4,5,6. If the pans balance, the fake is coin 7 or 8; weighing coin 7 against coin 8 reveals the lighter one.',
      'If one pan rises, the fake is among those three coins (the lighter pan). Let base be the first coin of that group. Weigh base against base + 1: if they balance the fake is base + 2, otherwise the lighter of the two is the fake.',
      'Every path through the decision tree uses exactly 2 weighings, which is why findLighterAmongEight() returns a weighing count of 2 in both branches.',
      'Source note: the Java helper reads the synthetic weights[] array directly to choose the branch. The trace shows the same comparisons as pan outcomes on a balance scale; the found index and weighing count match the helper exactly.',
    ],
    javaOutput,
  };
}

export const p10: PuzzleLogic<P10Draft, P10Input> = {
  defaultDraft: { mode: 'all', fake: 1 },
  presets: [
    { label: 'Verify all 8 positions (Java default)', draft: { mode: 'all', fake: 1 } },
    { label: 'Fake coin is #5', draft: { mode: 'single', fake: 5 } },
    { label: 'Fake coin is #8', draft: { mode: 'single', fake: 8 } },
  ],
  parse,
  solve,
};
