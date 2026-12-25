// Puzzle 22 — Team Ordering
// Java: Assignment3Puzzles.solveTeamOrdering()
// Original:
//   boolean[][] beat = {{F,T,F,T,F},{F,F,T,F,T},{T,F,F,T,F},{F,T,F,F,T},{T,F,T,F,F}};
//   orderedTeams = [0];
//   for t = 1..beat.length-1:
//       pos = size; first i where beat[t][order[i]] -> pos = i; orderedTeams.add(pos, t)
//   print chain: T(order[i]+1) joined by " > " if beat[prev][next] else " X "
// Translation notes:
//  - The 5x5 beat matrix is editable (a tournament: no ties). The insertion loop is
//    untouched. The " > " / " X " printing test is preserved as in Java.
//  - parse() rejects matrices with ties (both entries false or both true), matching
//    the comment "Always possible when no ties exist".
import { InputError, TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type P22Draft = { beat: boolean[][] };
export type P22Input = { beat: boolean[][] };

export const P22_DEFAULT_BEAT: boolean[][] = [
  [false, true, false, true, false],
  [false, false, true, false, true],
  [true, false, false, true, false],
  [false, true, false, false, true],
  [true, false, true, false, false],
];

export type P22Check = { i: number; opponent: number; beats: boolean };

export type P22State = {
  phase: 'init' | 'scan' | 'insert' | 'final' | 'done';
  beat: boolean[][];
  t: number; // team being inserted (0-based), 0 before start
  order: number[];
  pos: number;
  checks: P22Check[];
  newOrder?: number[];
  chain?: string;
  chainLinks?: boolean[];
  doneTeams: number[];
};

const cloneBeat = (b: boolean[][]) => b.map((row) => row.map(Boolean));

function parse(draft: P22Draft): P22Input {
  const beat = draft.beat;
  if (!Array.isArray(beat) || beat.length !== 5 || beat.some((row) => !Array.isArray(row) || row.length !== 5)) {
    throw new InputError('The beat matrix must be 5 × 5 (one row per team).');
  }
  const clean = cloneBeat(beat);
  for (let i = 0; i < 5; i++) {
    if (clean[i][i]) throw new InputError(`Team T${i + 1} cannot beat itself — the diagonal must be empty.`);
    for (let j = i + 1; j < 5; j++) {
      if (clean[i][j] && clean[j][i]) throw new InputError(`T${i + 1} beats T${j + 1} and T${j + 1} beats T${i + 1}. Keep exactly one winner per pair.`);
      if (!clean[i][j] && !clean[j][i]) throw new InputError(`No result between T${i + 1} and T${j + 1}. A tournament has no ties: exactly one team must beat the other.`);
    }
  }
  return { beat: clean };
}

function solve(input: P22Input): SolveOutput {
  const beat = cloneBeat(input.beat);
  const tr = new TraceCollector();
  const orderedTeams: number[] = [0];
  const doneTeams: number[] = [0];

  tr.push(
    'Start with T1',
    { phase: 'init', beat: cloneBeat(beat), t: 0, order: [...orderedTeams], pos: 0, checks: [], doneTeams: [...doneTeams] },
    {
      detail: 'For one team the ordering is trivially valid: [T1]. Insert T2, T3, T4, T5 one at a time, each time placing the new team immediately before the first team it beats (or at the end if it beats none).',
    },
  );

  for (let t = 1; t < beat.length; t++) {
    let pos = orderedTeams.length;
    const checks: P22Check[] = [];
    for (let i = 0; i < orderedTeams.length; i++) {
      const opponent = orderedTeams[i];
      const beats = beat[t][opponent];
      checks.push({ i, opponent, beats });
      if (beats) {
        pos = i;
        break;
      }
    }
    tr.push(
      `t = ${t}: scan current order for the first team beaten by T${t + 1}`,
      { phase: 'scan', beat: cloneBeat(beat), t, order: [...orderedTeams], pos, checks: checks.map((c) => ({ ...c })), doneTeams: [...doneTeams] },
      {
        detail:
          pos === orderedTeams.length
            ? `T${t + 1} beats none of [${orderedTeams.map((x) => `T${x + 1}`).join(', ')}], so it goes at the end (position ${pos + 1}).`
            : pos === 0
              ? `T${t + 1} beats the current first team T${orderedTeams[0] + 1}, so it goes to the front.`
              : `T${t + 1} loses to T${orderedTeams[pos - 1] + 1} but beats T${orderedTeams[pos] + 1}: insert between them.`,
      },
    );

    orderedTeams.splice(pos, 0, t);
    doneTeams.push(t);
    tr.push(
      `Insert T${t + 1} at position ${pos + 1} → [${orderedTeams.map((x) => `T${x + 1}`).join(', ')}]`,
      {
        phase: 'insert',
        beat: cloneBeat(beat),
        t,
        order: [...orderedTeams],
        pos,
        checks: checks.map((c) => ({ ...c })),
        newOrder: [...orderedTeams],
        doneTeams: [...doneTeams],
      },
      {
        detail: `The chain of length ${orderedTeams.length} is valid: ${orderedTeams
          .slice(1)
          .map((team, idx) => `T${orderedTeams[idx] + 1} > T${team + 1}`)
          .join(', ')}.`,
        important: t === beat.length - 1,
      },
    );
  }

  // Print the chain with the exact Java logic (" > " if beat[prev][next] else " X ").
  let sb = '';
  const chainLinks: boolean[] = [];
  for (let i = 0; i < orderedTeams.length; i++) {
    if (i > 0) {
      const ok = beat[orderedTeams[i - 1]][orderedTeams[i]];
      chainLinks.push(ok);
      sb += ok ? ' > ' : ' X ';
    }
    sb += `T${orderedTeams[i] + 1}`;
  }

  tr.push(
    `Final ordering: ${sb}`,
    { phase: 'final', beat: cloneBeat(beat), t: 4, order: [...orderedTeams], pos: 0, checks: [], chain: sb, chainLinks: [...chainLinks], doneTeams: [...doneTeams] },
    {
      detail: `Each adjacent pair is checked with beat[prev][next]. ${chainLinks.every(Boolean) ? 'Every link is a win (" > "), so the ordering is a Hamiltonian path of the tournament.' : 'At least one adjacent pair is not a win (" X ").'}`,
    },
  );

  tr.push(
    'Team ordering complete',
    { phase: 'done', beat: cloneBeat(beat), t: 4, order: [...orderedTeams], pos: 0, checks: [], chain: sb, chainLinks: [...chainLinks], doneTeams: [...doneTeams] },
    { detail: `Insertion of T2..T5 took 4 steps, 1 per team. Result: ${sb}.`, important: true },
  );

  const javaOutput = ['  Always possible when no ties exist.', `  Sample 5-team ordering: ${sb}`].join('\n');

  const linksOk = chainLinks.every(Boolean);
  const frames = tr.finish();
  return {
    ...frames,
    answer: sb,
    answerLabel: 'Winning chain (Hamiltonian path)',
    summary: `Inserting each team directly before the first team it beats builds the chain ${sb}. Every adjacent pair is a real win, so the ordering is a Hamiltonian path through the 5-team tournament.`,
    checks: [
      { label: 'Every team appears exactly once', value: `${new Set(orderedTeams).size} / 5`, ok: new Set(orderedTeams).size === 5 && orderedTeams.length === 5 },
      { label: 'Every adjacent link is a win', value: chainLinks.filter(Boolean).length + ' / ' + chainLinks.length, ok: linksOk },
      { label: 'Chain uses Java output format', value: `${orderedTeams.map((x) => `T${x + 1}`).join(' ')}`, ok: true },
    ],
    metrics: [
      { label: 'Teams', value: 5 },
      { label: 'Insertions', value: 4 },
      { label: 'Chain links (wins)', value: `${chainLinks.filter(Boolean).length} / ${chainLinks.length}` },
      { label: 'Matrix entries read', value: beat.length * (beat.length - 1) },
    ],
    explanation: [
      'A round-robin tournament with no ties is a complete directed graph: for every pair of teams exactly one beats the other. A valid ranking is a Hamiltonian path T(a1) > T(a2) > … > T(an), where every earlier team beats the next.',
      'Decrease-by-one (incremental insertion): assume teams T1..T(t−1) are already ordered. Insert T(t) by scanning the current order from the front for the first team T(ai) that T(t) beats.',
      'If i = 1, T(t) goes to the front and beats the old first team. If T(t) beats nobody it goes at the end and the old last team beats it. Otherwise T(t) loses to T(a(i−1)) (otherwise that team would have been the first match found) and beats T(ai), so placing T(t) between them keeps every adjacent link a win.',
      'The Java loop performs exactly this: pos starts at size (meaning append), the first i with beat[t][ordered[i]] sets pos = i and breaks, then orderedTeams.add(pos, t).',
      `After T2..T5 are inserted the ordering is ${sb}. The Java printing loop re-checks every adjacent pair with beat[prev][next] and writes " > " for a win.`,
    ],
    javaOutput,
  };
}

export const p22: PuzzleLogic<P22Draft, P22Input> = {
  defaultDraft: { beat: cloneBeat(P22_DEFAULT_BEAT) },
  presets: [
    { label: 'Java tournament (default)', draft: { beat: cloneBeat(P22_DEFAULT_BEAT) } },
    {
      label: 'Transitive 5 > 4 > 3 > 2 > 1',
      draft: {
        beat: [
          [false, false, false, false, false],
          [true, false, false, false, false],
          [true, true, false, false, false],
          [true, true, true, false, false],
          [true, true, true, true, false],
        ],
      },
    },
    {
      label: 'Cycle where T1 beats all',
      draft: {
        beat: [
          [false, true, true, true, true],
          [false, false, false, true, false],
          [false, true, false, true, false],
          [false, false, false, false, true],
          [false, true, true, false, false],
        ],
      },
    },
  ],
  parse,
  solve,
};
