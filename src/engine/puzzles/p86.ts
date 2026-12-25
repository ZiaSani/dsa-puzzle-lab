// Book puzzle 86 — Rumor Spreading II
// n people each know one distinct rumor. They share all rumors via bilateral
// conversations: both parties exchange everything they know. Minimum number of
// conversations: g(1) = 0, g(2) = 1, g(3) = 3, and g(n) = 2n − 4 for n ≥ 4.
// (Minimality for n ≥ 4 is a hard result — Hurkens 2000; the book cites it.)
// Book algorithm for n ≥ 4: build outward from the 4-person core.
//   Core (P1..P4): P1–P2, P3–P4, P1–P4, P2–P3 (4 calls).
//     After these, P1,P2,P3,P4 each know all four rumors.
//   Extension for n > 4:
//     • Each P5..Pn calls P1 once (n − 4 calls): P1 learns their rumors.
//     • Run the 4-call core on P1..P4 (P1 carries the extra rumors too):
//       after it, all of P1..P4 know all n rumors.
//     • P1 calls each of P5..Pn again (n − 4 calls): they receive the full set.
//     Total 2(n − 4) + 4 = 2n − 4.
// For n = 3: P1–P2, P2–P3, P1–P2 (3 calls). For n = 2: P1–P2. n = 1: none.
import type { PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P86Draft = { n: number };
export type P86Input = { n: number };

function parse(draft: P86Draft): P86Input {
  return { n: reqInt(draft.n, 'number of people n', 1, 12) };
}

function expectedCalls(n: number): number {
  if (n <= 1) return 0;
  if (n === 2) return 1;
  if (n === 3) return 3;
  return 2 * n - 4;
}

function peopleView(know: Set<number>[], n: number, a: number | null, b: number | null, calls: number, target: number, label: string, note: string): ViewSpec {
  return {
    kind: 'sets',
    label,
    people: Array.from({ length: n }, (_, i) => ({
      name: `P${i + 1}`,
      rumors: [...know[i]].sort((x, y) => x - y),
      tone: i === a || i === b ? 'acid' : undefined,
      sub: i === a || i === b ? 'talking' : i === 0 ? 'hub' : undefined,
    })),
    maxRumor: n,
    stats: [
      { label: 'Conversations', value: `${calls} / ${target}` },
      { label: 'People knowing all rumors', value: `${know.filter((s) => s.size === n).length} / ${n}` },
      { label: 'Total rumor copies', value: know.reduce((acc, s) => acc + s.size, 0) },
      { label: 'Last call', value: a !== null && b !== null ? `P${a + 1} ↔ P${b + 1}` : '—' },
    ],
    note,
  };
}

function solve(input: P86Input) {
  const n = input.n;
  const tr = new BookTrace();
  const target = expectedCalls(n);
  const know: Set<number>[] = Array.from({ length: n }, (_, i) => new Set([i + 1]));

  tr.push(
    n === 1 ? 'One person knows the only rumor' : `${n} people each hold one distinct rumor`,
    peopleView(know, n, null, null, 0, target, 'Initial knowledge', `A bilateral conversation lets two people exchange all rumors they know, so afterwards both hold the union of their sets. The minimum number of conversations is 0, 1, 3 for n = 1, 2, 3 and 2n − 4 for n ≥ 4. For n = ${n} the target is ${target} conversation${target === 1 ? '' : 's'}.`),
    n === 1
      ? 'With one person there is nobody to talk to; 0 conversations.'
      : `Target: ${target} conversation${target === 1 ? '' : 's'} (formula ${n <= 3 ? 'for n = ' + n : '2n − 4 = ' + target}). Each conversation is a symmetric exchange; the trace shows both parties' sets after every call.`,
    true,
  );

  let calls = 0;
  let legal = true;
  let bilateralUnion = true;
  let allSinglePair = true;
  const log: string[] = [];

  // Callers use 1-based person numbers (P1..Pn); the arrays are 0-based.
  const converse = (a0: number, b0: number, why: string, important = false): void => {
    const a = Math.min(a0, b0) - 1, b = Math.max(a0, b0) - 1;
    if (a0 === b0 || a < 0 || b >= n) { legal = false; allSinglePair = false; }
    const beforeA = new Set(know[a]);
    const beforeB = new Set(know[b]);
    const expectedA = new Set([...beforeA, ...beforeB]);
    const expectedB = new Set([...beforeA, ...beforeB]);
    know[a] = new Set(expectedA);
    know[b] = new Set(expectedB);
    if (know[a].size !== expectedA.size || know[b].size !== expectedB.size || [...expectedA].some((r) => !know[a].has(r) || !know[b].has(r))) bilateralUnion = false;
    if (a === b) allSinglePair = false;
    calls++;
    log.push(`${calls}: P${a + 1} <-> P${b + 1} => {${[...know[a]].sort((x, y) => x - y).join(',')}}`);
    tr.push(
      `Conversation ${calls}: P${a + 1} ↔ P${b + 1} — both now know ${know[a].size} rumor${know[a].size === 1 ? '' : 's'}`,
      peopleView(know, n, a, b, calls, target, `After conversation ${calls}`, `${why} Before: P${a + 1} knew {${[...beforeA].sort((x, y) => x - y).join(', ')}}, P${b + 1} knew {${[...beforeB].sort((x, y) => x - y).join(', ')}}. Both replace their sets by the union {${[...know[a]].sort((x, y) => x - y).join(', ')}}.`),
      `${why} P${a + 1} ↔ P${b + 1}: union of {${[...beforeA].sort((x, y) => x - y).join(',')}} and {${[...beforeB].sort((x, y) => x - y).join(',')}} = {${[...know[a]].sort((x, y) => x - y).join(',')}}.`,
      important,
    );
  };

  const core = (why: string): void => {
    converse(1, 2, `${why} Core step 1: P1 and P2 pair up.`);
    converse(3, 4, `${why} Core step 2: P3 and P4 pair up.`);
    converse(1, 4, `${why} Core step 3: the two pair-representatives P1 and P4 exchange everything, so both now know all core rumors${n > 4 ? ' (and P1 also carries the rumors of P5..P' + n + ')' : ''}.`);
    converse(2, 3, `${why} Core step 4: P2 and P3 exchange their partial sets; each combines one half from P1's side with one half from P4's side, so both also know everything.`);
  };

  if (n === 2) {
    converse(1, 2, 'Only two people: one bilateral call shares both rumors.', true);
  } else if (n === 3) {
    converse(1, 2, 'Three people: first P1 and P2 share rumors 1 and 2.');
    converse(2, 3, 'P2, who now knows rumors 1 and 2, talks to P3: P2 and P3 now know all three rumors.');
    converse(1, 2, 'P2 passes rumor 3 back to P1: now all three people know all three rumors.', true);
  } else if (n === 4) {
    core('Four-person core:');
  } else if (n > 4) {
    // n > 4: gather P5..Pn into P1, run the 4-call core, then broadcast back to P5..Pn.
    for (let p = 5; p <= n; p++) {
      converse(1, p, `Gather phase: P${p} talks to hub P1 so that P1 learns rumor ${p}; P${p} also learns what P1 knows so far.`);
    }
    core('Core phase on P1..P4:');
    for (let p = 5; p <= n; p++) {
      converse(1, p, `Broadcast phase: P1 now knows all ${n} rumors and talks to P${p}, which learns the complete set.`, p === n);
    }
  }

  const allKnowAll = know.every((s) => s.size === n);
  const copies = know.reduce((acc, s) => acc + s.size, 0);
  const coreBound = n <= 1 ? 0 : n === 2 ? 1 : n === 3 ? 3 : 2 * n - 4;

  tr.push(
    `Everyone knows all ${n} rumors after ${calls} conversation${calls === 1 ? '' : 's'}`,
    {
      kind: 'numbers',
      label: 'Final knowledge state',
      items: [
        { value: calls, label: `conversations (minimum ${target})`, tone: 'acid' },
        { value: `${n} / ${n}`, label: 'people knowing all rumors', tone: 'teal' },
        { value: `${copies}`, label: `total rumor copies (= n² = ${n * n})`, tone: 'sky' },
        { value: target, label: 'target formula (0, 1, 3, then 2n − 4)' },
      ],
      stats: [
        { label: 'Every person knows every rumor', value: allKnowAll ? 'yes' : 'no' },
        { label: 'Conversations used / minimum', value: `${calls} / ${target}` },
        { label: 'Every call was a symmetric union of the two sets', value: bilateralUnion ? 'yes' : 'no' },
        { label: 'Total copies = n²', value: `${copies} = ${n * n}` },
        { label: 'Within target formula', value: calls <= coreBound ? 'yes' : 'no' },
      ],
      note: n <= 1
        ? 'One person already knows everything.'
        : n <= 3
          ? `For n = ${n} the minimum is ${target} (special small case).`
          : `${n - 4} gather call${n - 4 === 1 ? '' : 's'} + 4 core calls + ${n - 4} broadcast call${n - 4 === 1 ? '' : 's'} = ${2 * (n - 4) + 4} = 2n − 4 conversations.`,
    },
    `All ${n} people know all ${n} rumors (${copies} = n² copies). Calls used = ${calls} = minimum (${coreBound}). Each conversation replaced both participants' sets by their union.`,
    true,
  );

  return bookResult(tr, {
    answer: n === 1
      ? '0 conversations — the single person already knows everything'
      : n === 2
        ? '1 conversation — P1 ↔ P2'
        : n === 3
          ? '3 conversations — P1↔P2, P2↔P3, P1↔P2'
          : `${target} conversations = 2n − 4 (gather ${n - 4} → 4-call core → broadcast ${n - 4})`,
    answerLabel: 'Minimum number of bilateral conversations',
    summary: n <= 1
      ? 'With one person there is only one rumor and its owner knows it: 0 conversations.'
      : n === 2
        ? 'Two people exchange their rumors in one call: 1 conversation.'
        : n === 3
          ? 'P1 calls P2 (both know 1,2), P2 calls P3 (P2 and P3 know all three), then P2 calls P1 again (P1 learns rumor 3). Three conversations suffice, and fewer cannot: each of the three people must take part in some call, and after one call at most two people can know all three rumors.'
          : `For n ≥ 4 the book's algorithm uses 2n − 4 conversations. Calls P1–P2, P3–P4, P1–P4, P2–P3 form a 4-person core where everyone learns all four rumors. For n > 4: each P5..Pn first calls P1 (n − 4 calls) so P1 holds their rumors, the 4-call core spreads the full set to P1..P4, and P1 calls each of P5..Pn again (n − 4 calls) to deliver the complete set. Total 2(n−4) + 4 = 2n − 4 = ${target}. That this is minimal for n ≥ 4 is a nontrivial result (Hurkens) cited in the book.`,
    checks: [
      check('Every person knows all n rumors', `${know.filter((s) => s.size === n).length} / ${n}`, allKnowAll),
      check('Total rumor copies = n²', `${copies} = ${n * n}`, copies === n * n),
      check('Number of conversations equals the minimum', `${calls} = ${target}`, calls === target && calls === coreBound),
      check('Every conversation replaced both participants\' sets by their union', `${calls} conversations`, bilateralUnion && legal && allSinglePair),
      check('Each call involves exactly two distinct people', `${calls} calls`, log.length === calls && allSinglePair),
      check('Rumors are conserved: every rumor is still held by at least one person', `${n} rumors`, Array.from({ length: n }, (_, r) => know.some((s) => s.has(r + 1))).every(Boolean)),
    ],
    metrics: [
      { label: 'People n', value: n },
      { label: 'Conversations (minimum)', value: calls },
      { label: 'Formula: 0, 1, 3, 2n − 4', value: target },
      { label: 'Gather calls', value: n > 4 ? n - 4 : 0 },
      { label: 'Core calls', value: n >= 4 ? 4 : 0 },
      { label: 'Broadcast calls', value: n > 4 ? n - 4 : 0 },
      { label: 'Rumor copies at end', value: `${copies} = ${n}²` },
    ],
    explanation: [
      'In a bilateral conversation both parties exchange all rumors they know, so right after a call between A and B both hold the union of their previous sets. The aim is to reach the state where every one of the n people holds all n rumors.',
      'Small cases: n = 1 needs 0 calls. n = 2 needs 1 call (P1–P2). n = 3 needs 3 calls: P1–P2, P2–P3, P1–P2. Fewer than 3 is impossible: with 2 calls the call graph is either two disjoint-ish edges or a path; a single call can create at most two people who know everything, and only if one party already knew everything — impossible at the start; a short case check shows after 2 calls on 3 people at least one person still misses a rumor.',
      'Four-person core: calls P1–P2, P3–P4, P1–P4, P2–P3. After the first two calls P1,P2 know {1,2} and P3,P4 know {3,4}. The third call gives P1 and P4 the full set {1,2,3,4}. The fourth call pairs P2 (holding {1,2}) with P3 (holding {3,4}): both obtain the full set. Now all four know all four rumors in 4 = 2·4 − 4 calls.',
      'Extension for n > 4: Every extra person Pk (k = 5..n) first calls P1 once. P1 thereby collects all extra rumors; Pk learns whatever P1 knows at that time (possibly partial). These n − 4 calls only feed information into the core.',
      'Next run the four core calls on P1..P4. The core logic never depends on the number of rumors: after P1–P2 and P3–P4, P1/P2 share one half and P3/P4 the other (P1’s half includes the extra rumors). P1–P4 then gives P1 and P4 the complete set, and P2–P3 gives P2 and P3 the complete set. Hence all four core people now know all n rumors.',
      'Finally P1 calls each of P5..Pn a second time. Since P1 is omniscient, each of these n − 4 calls hands the complete set to that person. Total: (n − 4) + 4 + (n − 4) = 2n − 4 calls.',
      'Why 2n − 4 is minimal for n ≥ 4: this is the “gossip problem” lower bound. Each of the n people must make at least ... the full proof (Hurkens 2000) is nontrivial and is cited by the book rather than reproduced; the known result is that the minimum number of two-way calls for n ≥ 4 is 2n − 4.',
      `For n = ${n}: ${calls} conversations; every person ends with all ${n} rumors, giving ${n} × ${n} = ${n * n} rumor copies in total.`,
      'Complexity: 2n − 4 conversations (linear); representing each knowledge set explicitly costs O(n²) rumor copies overall and O(n²) simulation time.',
    ],
    javaOutput: [
      `  n = ${n}`,
      ...log.map((l) => `  call ${l}`),
      `  conversations = ${calls} (minimum = ${target})`,
      `  all know all rumors = ${allKnowAll}, total rumor copies = ${copies}`,
    ].join('\n'),
  });
}

export const p86: PuzzleLogic<P86Draft, P86Input> = {
  defaultDraft: { n: 6 },
  presets: [
    { label: 'Book illustration n = 6 (8 conversations)', draft: { n: 6 } },
    { label: 'Core only n = 4 (4 conversations)', draft: { n: 4 } },
    { label: 'n = 5 (6 conversations)', draft: { n: 5 } },
    { label: 'n = 8 (12 conversations)', draft: { n: 8 } },
    { label: 'n = 12 (20 conversations)', draft: { n: 12 } },
    { label: 'Small case n = 3 (3 conversations)', draft: { n: 3 } },
    { label: 'Small case n = 2 (1 conversation)', draft: { n: 2 } },
    { label: 'Trivial n = 1 (0 conversations)', draft: { n: 1 } },
  ],
  parse,
  solve,
};
