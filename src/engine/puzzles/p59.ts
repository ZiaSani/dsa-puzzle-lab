// Book puzzle 59 — Hats of Two Colors
// 12 prisoners, each sees the other 11 hats; there is at least one hat of each
// colour. Prisoners line up every 5 minutes from 12:05 to 12:55. If exactly k
// hats are black (1 <= k <= 11), nobody steps forward on line-ups 1..k-1 and
// all k black-hat prisoners step forward together on line-up k.
import type { PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P59Draft = { black: number };
export type P59Input = { black: number };

const PRISONERS = 12;

function parse(draft: P59Draft): P59Input {
  return { black: reqInt(draft.black, 'number of black hats', 1, PRISONERS - 1) };
}

function lineUpTime(round: number): string {
  const mins = 5 * round;
  const h = 12;
  return `${h}:${String(mins).padStart(2, '0')}`;
}

function hatsView(k: number, round: number, step: string, note: string): ViewSpec {
  const items = Array.from({ length: PRISONERS }, (_, i) => {
    const black = i < k;
    return {
      text: black ? 'B' : 'W',
      sub: `#${i + 1}`,
      tone: black ? ('violet' as const) : ('acid' as const),
      ring: round === k && black,
      mark: round === k && black ? '▲' : undefined,
    };
  });
  return {
    kind: 'tokens',
    label: round === 0 ? '12 hats (prisoners numbered #1–#12)' : `Line-up at ${lineUpTime(round)}`,
    items,
    columns: 6,
    stats: [
      { label: 'Line-up', value: round === 0 ? '—' : `${round} (${lineUpTime(round)})` },
      { label: 'Black hats k', value: k },
      { label: 'White hats', value: PRISONERS - k },
      { label: 'Step forward', value: step },
    ],
    note,
  };
}

function solve(input: P59Input) {
  const k = input.black;
  const tr = new BookTrace();
  let stepFrames = 0;
  let lastStepped = 0;

  tr.push(
    'Hats placed: at least one of each colour',
    hatsView(k, 0, 'none yet', 'Everyone sees 11 hats but not their own. Each black-hat prisoner counts k − 1 = ' + (k - 1) + ' black hats on others; each white-hat prisoner counts k = ' + k + '. All know there is at least one black hat and at least one white hat.'),
    `Exactly ${k} black hats are on the prisoners' heads (k = ${k}, 1 ≤ k ≤ 11). The prisoners cannot communicate; each line-up is a synchronous test.`,
    true,
  );

  for (let r = 1; r <= k; r++) {
    const stepping = r === k ? k : 0;
    if (stepping > 0) lastStepped = stepping;
    stepFrames++;
    tr.push(
      r === k
        ? `Line-up ${r} (${lineUpTime(r)}): all ${k} black-hat prisoners step forward`
        : `Line-up ${r} (${lineUpTime(r)}): nobody steps forward`,
      hatsView(
        k,
        r,
        stepping === 0 ? '0 prisoners' : `${stepping} prisoners`,
        r === k
          ? `Induction: everyone now knows there cannot be only ${k - 1} black hats, because if there were, those ${k - 1} prisoners would have stepped forward on line-up ${k - 1}. A black-hat prisoner who sees ${k - 1} black hats therefore concludes they are the k-th. A white-hat prisoner sees ${k} black hats and stays.`
          : `After ${r - 1} silent line-up${r - 1 === 1 ? '' : 's'}: each black-hat prisoner sees ${k - 1} black hats and cannot yet tell whether they are white (total ${k - 1}) or black (total ${k}). A white-hat prisoner sees ${k} and knows they are not the last possible black hat. Nobody can step forward yet.`,
      ),
      r === k
        ? `On line-up ${r}, exactly the ${k} black-hat prisoners step forward; the ${PRISONERS - k} white-hat prisoners never do.`
        : `Line-up ${r}: 0 prisoners step forward. The base case r = 1 would force the step if there were only one black hat; its silence is information for the next line-up.`,
      r === k,
    );
  }

  const finalRound = k;
  tr.push(
    `Freed on line-up ${finalRound} at ${lineUpTime(finalRound)}`,
    {
      kind: 'numbers',
      label: 'Result',
      items: [
        { value: lineUpTime(finalRound), label: 'time of the successful line-up' },
        { value: finalRound, label: 'line-up number', tone: 'acid' },
        { value: k, label: 'prisoners stepping forward', tone: 'sky' },
      ],
      stats: [
        { label: 'Black hats k', value: k },
        { label: 'Silent line-ups first', value: k - 1 },
        { label: 'Step forward on line-up', value: k },
        { label: 'Prisoners stepping forward', value: lastStepped },
      ],
      note: `With k = ${k} black hats the first k − 1 line-ups are silent and on line-up k (at ${lineUpTime(k)}) every black-hat prisoner steps forward together. Since k ≤ 11, the test always finishes by 12:55.`,
    },
    `The successful line-up is number ${k}, held at ${lineUpTime(k)}, and exactly ${k} prisoners step forward — precisely those wearing black hats.`,
    true,
  );

  const expectedTime = `${12}:${String(5 * k).padStart(2, '0')}`;
  return bookResult(tr, {
    answer: `Line-up ${k} at ${lineUpTime(k)}: the ${k} black-hat prisoners step forward`,
    answerLabel: 'Who steps forward, and when',
    summary: `If exactly k hats are black, the prisoners use induction on k. All k black-hat prisoners see k − 1 black hats. For k = 1 the lone black-hat wearer sees none and steps at 12:05. Each silent line-up eliminates the next smaller case, so the k black-hat prisoners step forward together on line-up ${k} (${lineUpTime(k)}); the white-hat prisoners never step.`,
    checks: [
      check('Both colours are present', `${k} black, ${PRISONERS - k} white`, k >= 1 && k <= PRISONERS - 1),
      check('Successful line-up is number k', `${k} at ${lineUpTime(k)}`, finalRound === k && expectedTime === lineUpTime(finalRound)),
      check('Line-up falls within 12:05–12:55', lineUpTime(finalRound), finalRound >= 1 && finalRound <= 11),
      check('Exactly k prisoners step forward', `${lastStepped} = ${k}`, lastStepped === k),
      check('No prisoner steps on line-ups 1..k−1', `${k - 1} silent line-up${k - 1 === 1 ? '' : 's'}`, lastStepped === k && stepFrames === k),
    ],
    metrics: [
      { label: 'Prisoners', value: PRISONERS },
      { label: 'Black hats k', value: k },
      { label: 'Silent line-ups', value: k - 1 },
      { label: 'Successful line-up time', value: lineUpTime(k) },
      { label: 'Prisoners stepping forward', value: lastStepped },
    ],
    explanation: [
      'Every prisoner sees the other 11 hats. A black-hat prisoner counts k − 1 black hats; a white-hat prisoner counts k. Everyone also knows there is at least one black hat and at least one white hat.',
      'Base case k = 1: the single black-hat prisoner sees zero black hats. Combined with “at least one black hat”, they know their own hat is black and step forward on the first line-up (12:05).',
      'Induction step: suppose that with j black hats the j black-hat wearers step forward on line-up j. If nobody steps forward on line-up j, everyone learns that there are more than j black hats.',
      'With k black hats, each black-hat prisoner sees k − 1 black hats and is unsure between total k − 1 (own hat white) and total k (own hat black). After k − 1 silent line-ups, the k − 1 scenario is ruled out — those prisoners would have stepped on line-up k − 1. So on line-up k every black-hat prisoner steps forward.',
      'A white-hat prisoner sees k black hats. On line-up k they know the total is k, not k − 1, and their own hat must be white — so they stay still. The rule “all black hats and only black hats” is satisfied.',
      'Why nobody acts earlier: on line-up r < k, a black-hat prisoner sees k − 1 > r − 1 black hats, consistent with both own colours; a white-hat prisoner sees k and is sure they are not black.',
      `Here k = ${k}: line-ups 1..${k - 1} are silent and on line-up ${k} at ${lineUpTime(k)} the ${k} black-hat prisoners step forward. Worst case k = 11 uses line-up 11 at 12:55, exactly the last scheduled line-up.`,
      'This is the standard “muddy children” / common-knowledge induction. The only assumption needed is that all prisoners are perfect reasoners and know the others are too.',
    ],
    javaOutput: [
      `  prisoners = ${PRISONERS}, black hats = ${k}`,
      ...Array.from({ length: k }, (_, i) => `  line-up ${i + 1} at 12:${String(5 * (i + 1)).padStart(2, '0')}: ${i + 1 === k ? `${k} step forward` : 'nobody steps forward'}`),
      `  freed at 12:${String(5 * k).padStart(2, '0')} on line-up ${k}`,
    ].join('\n'),
  });
}

export const p59: PuzzleLogic<P59Draft, P59Input> = {
  defaultDraft: { black: 4 },
  presets: [
    { label: 'Default (4 black hats)', draft: { black: 4 } },
    { label: 'One black hat (steps at 12:05)', draft: { black: 1 } },
    { label: 'Last possible line-up (11 black hats)', draft: { black: 11 } },
    { label: 'Seven black hats (12:35)', draft: { black: 7 } },
  ],
  parse,
  solve,
};
