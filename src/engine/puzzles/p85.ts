// Book puzzle 85 — Rumor Spreading I
// n people each know a different rumor; they share news by one-way electronic
// messages. A sender includes all rumors he/she knows; each message has one
// addressee. Minimum number of messages: 0 for n = 1, 2n − 2 for n ≥ 2.
// Hub algorithm (one of the book's optimal schemes):
//   1. Persons 2..n each send everything they know to person 1 (n−1 messages).
//      Person 1 accumulates all n rumors.
//   2. Person 1 sends the complete set of n rumors to each of persons 2..n
//      (n−1 messages). Total 2n − 2.
// Lower bound: let E be the first person who knows all n rumors. Before that
// moment each of the n−1 rumors other than E's own must have crossed at least
// one message, requiring ≥ n−1 messages. Afterwards each of the other n−1
// people must receive at least one further message to learn the complete set
// (one addressee per message), so ≥ n−1 more. Total ≥ 2n − 2.
import type { PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P85Draft = { n: number };
export type P85Input = { n: number };

function parse(draft: P85Draft): P85Input {
  return { n: reqInt(draft.n, 'number of people n', 1, 12) };
}

function peopleView(know: Set<number>[], n: number, from: number | null, to: number | null, messages: number, target: number, label: string, note: string): ViewSpec {
  return {
    kind: 'sets',
    label,
    people: Array.from({ length: n }, (_, i) => ({
      name: `P${i + 1}`,
      rumors: [...know[i]].sort((a, b) => a - b),
      tone: i === to ? 'acid' : i === from ? 'sky' : undefined,
      sub: i === to ? 'receiving' : i === from ? 'sending' : i === 0 ? 'hub' : undefined,
    })),
    maxRumor: n,
    stats: [
      { label: 'Messages', value: `${messages} / ${target}` },
      { label: 'People who know all rumors', value: know.filter((s) => s.size === n).length + ` / ${n}` },
      { label: 'Total rumor copies held', value: know.reduce((a, s) => a + s.size, 0) },
      { label: 'Last message', value: from !== null && to !== null ? `P${from + 1} → P${to + 1}` : '—' },
    ],
    note,
  };
}

function solve(input: P85Input) {
  const n = input.n;
  const tr = new BookTrace();
  const target = n === 1 ? 0 : 2 * n - 2;
  const know: Set<number>[] = Array.from({ length: n }, (_, i) => new Set([i + 1]));
  const setup = () => peopleView(know, n, null, null, 0, target, 'Initial knowledge: each person has one rumor', `Person i is represented by the set of rumor numbers they know. Initially P${n > 1 ? 'i' : '1'} knows only rumor i. A message goes from one sender to one addressee and carries all rumors the sender currently knows. Goal: every person knows all ${n} rumors.`);

  tr.push(
    n === 1 ? 'One person already knows the only rumor' : `${n} people, ${n} distinct rumors, empty inboxes`,
    setup(),
    n === 1
      ? 'With n = 1 there is nobody else to inform: 0 messages are needed (formula 2n − 2 = 0).'
      : `Minimum number of messages = 2n − 2 = ${target}. Scheme: everyone sends to P1 (n − 1 = ${n - 1} messages), P1 then broadcasts the merged set to everyone else (n − 1 = ${n - 1} messages).`,
    true,
  );

  let messages = 0;
  let legal = true;
  let allMessagesSingleAddressee = true;
  const log: string[] = [];

  const send = (from1: number, to1: number, purpose: string, important = false): void => {
    const from = from1 - 1;
    const to = to1 - 1;
    if (from === to) legal = false;
    const carried = [...know[from]].sort((a, b) => a - b);
    const before = know[to].size;
    for (const r of carried) know[to].add(r);
    messages++;
    if (to < 0 || to >= n) allMessagesSingleAddressee = false;
    log.push(`${messages}: P${from + 1} -> P${to + 1} carries {${carried.join(',')}}`);
    tr.push(
      `Message ${messages}: P${from + 1} → P${to + 1} carries ${carried.length} rumor${carried.length === 1 ? '' : 's'}`,
      peopleView(know, n, from, to, messages, target, `After message ${messages}`, `${purpose} Sender P${from + 1} sends its complete set {${carried.join(', ')}} to the single addressee P${to + 1}; P${to + 1} grows from ${before} to ${know[to].size} known rumor${know[to].size === 1 ? '' : 's'}.`),
      `${purpose} P${from + 1} → P${to + 1}: {${carried.join(', ')}} (${carried.length} rumor${carried.length === 1 ? '' : 's'}).`,
      important,
    );
  };

  if (n > 1) {
    // Phase 1: persons 2..n send their rumor to hub P1.
    for (let p = 2; p <= n; p++) {
      send(p, 1, `Phase 1 (gather): P${p} sends its current knowledge to hub P${p === n ? 1 : 1}.`);
    }
    const hubComplete = know[0].size === n;
    // Phase 2: P1 broadcasts the full set to everyone else.
    for (let p = 2; p <= n; p++) {
      send(1, p, `Phase 2 (broadcast): hub P1${hubComplete ? ' now knows all n rumors and' : ' (ERROR: incomplete)'} sends the complete set to P${p}.`, p === n);
    }
  }

  const allKnowAll = know.every((s) => s.size === n);
  const copies = know.reduce((a, s) => a + s.size, 0);
  const lowerBoundGather = n === 1 ? 0 : n - 1;
  const lowerBoundBroadcast = n === 1 ? 0 : n - 1;

  tr.push(
    n === 1 ? 'Everyone (the single person) knows all rumors: 0 messages' : `Everyone knows all ${n} rumors after ${messages} = 2n − 2 messages`,
    {
      kind: 'numbers',
      label: 'Final knowledge state',
      items: [
        { value: messages, label: `messages (minimum 2n − 2 = ${target})`, tone: 'acid' },
        { value: `${copies}`, label: `rumor copies held (all ${n} people × ${n} rumors = ${n * n})`, tone: 'sky' },
        { value: n === 1 ? '1 / 1' : `${n} / ${n}`, label: 'people knowing all rumors', tone: 'teal' },
        { value: 'all', label: 'rumors at every person' },
      ],
      stats: [
        { label: 'Every person knows every rumor', value: allKnowAll ? 'yes' : 'no' },
        { label: 'Messages used', value: messages },
        { label: 'Formula 2n − 2', value: target },
        { label: 'Total copies = n²', value: `${copies} = ${n * n}` },
        { label: 'Gather + broadcast lower bound', value: `${lowerBoundGather} + ${lowerBoundBroadcast} = ${lowerBoundGather + lowerBoundBroadcast}` },
      ],
      note: n === 1
        ? 'With a single person there is nothing to send.'
        : `Phase 1 gathered all ${n} rumors at P1 using n − 1 = ${n - 1} messages; Phase 2 broadcast the full set from P1 to the other n − 1 people using ${n - 1} messages. Total ${messages} = 2n − 2, matching the lower bound.`,
    },
    n === 1
      ? 'n = 1: one person already knows the single rumor; 0 = 2·1 − 2 messages.'
      : `All ${n} people know all ${n} rumors (${copies} = n² copies in total). Messages = ${messages} = 2n − 2, meeting the lower bound of n − 1 messages to assemble the full set and n − 1 messages to deliver it to the remaining people.`,
    true,
  );

  return bookResult(tr, {
    answer: n === 1 ? '0 messages (one person already knows everything)' : `${target} messages = 2n − 2 (hub gather-and-broadcast)`,
    answerLabel: 'Minimum number of one-way messages',
    summary: n === 1
      ? 'With n = 1 there is only one rumor and its owner knows it, so no messages are needed; 2n − 2 = 0.'
      : `Designate P1 as hub. Each of P2..P${n} sends its rumor to P1 (${n - 1} messages), so P1 knows all ${n} rumors. Then P1 sends the combined set to each of P2..P${n} (${n - 1} messages). Total 2n − 2 = ${target}. This is optimal: before any person can know all n rumors at least n − 1 messages must carry the other n − 1 rumors to that person, and after the first expert appears at least n − 1 further messages (one per addressee) are needed for the other people to learn everything.`,
    checks: [
      check('Every person knows all n rumors', `${know.filter((s) => s.size === n).length} / ${n}`, allKnowAll),
      check('Total rumor copies = n²', `${copies} = ${n * n}`, copies === n * n),
      check('Messages used = 2n − 2', `${messages} = ${target}`, messages === target),
      check('Each message has one sender and one addressee', `${messages} messages`, legal && allMessagesSingleAddressee),
      check('Each message carried the sender\'s complete current knowledge', `${messages} messages replayed`, (() => {
        // Replay from scratch using the logged messages; verify each carried set equals sender's knowledge before the message.
        const K: Set<number>[] = Array.from({ length: n }, (_, i) => new Set([i + 1]));
        for (const l of log) {
          const m = /^\d+: P(\d+) -> P(\d+) carries \{([^}]*)\}$/.exec(l);
          if (!m) return false;
          const from = Number(m[1]) - 1, to = Number(m[2]) - 1;
          const carried = m[3] === '' ? [] : m[3].split(',').map(Number);
          const sender = [...K[from]].sort((a, b) => a - b);
          if (sender.join(',') !== carried.join(',')) return false;
          for (const r of carried) K[to].add(r);
        }
        return K.every((s) => s.size === n);
      })()),
      check('Lower bound 2n − 2 achieved', `${(n === 1 ? 0 : n - 1)} + ${(n === 1 ? 0 : n - 1)} = ${lowerBoundGather + lowerBoundBroadcast} = ${messages}`, lowerBoundGather + lowerBoundBroadcast === messages && messages === target),
    ],
    metrics: [
      { label: 'People n', value: n },
      { label: 'Messages (minimum)', value: messages },
      { label: 'Formula 2n − 2', value: target },
      { label: 'Gather phase messages', value: lowerBoundGather },
      { label: 'Broadcast phase messages', value: lowerBoundBroadcast },
      { label: 'Rumor copies at end', value: `${copies} = ${n}²` },
    ],
    explanation: [
      'Model: n people P1..Pn; P_i initially knows only rumor i. A message has exactly one sender and one addressee, and the sender automatically includes every rumor he or she currently knows. There is no limit on message size.',
      'Upper bound (hub algorithm): P1 is the hub. Phase 1: for i = 2..n, P_i sends its knowledge to P1. After these n − 1 messages, P1 has received rumor i from each P_i and knows all n rumors. Phase 2: P1 sends its complete set to P2, P3, …, Pn, one message each (n − 1 messages). Now everyone knows all n rumors. Total (n − 1) + (n − 1) = 2n − 2 messages.',
      'Lower bound: consider the first moment at which some person E knows all n rumors. Initially E knows only its own rumor; each of the other n − 1 rumors must have traversed at least one message to reach E (or to reach someone who later sent it to E). A single message can introduce at most one rumor that E does not already have along the chain, so at least n − 1 messages were sent up to that moment.',
      'After that moment, each of the other n − 1 people still lacks at least one rumor (they did not know all n when E first did). Each such person must receive at least one more message carrying the missing information. Since each message has only one addressee, at least n − 1 additional messages are required. Hence total ≥ 2n − 2.',
      'The hub algorithm meets the lower bound, so 2n − 2 messages is optimal for n ≥ 2. The book also describes a greedy chain version: P1→P2, P2→P3, …, P_{n−1}→Pn accumulates all rumors at Pn in n − 1 messages, then Pn sends the combined set to P1..P_{n−1}; it uses the same 2n − 2 messages.',
      'n = 1 is the trivial special case: the only person already knows the only rumor; 2n − 2 = 0.',
      `For n = ${n}: ${messages} messages were used (${lowerBoundGather} gather + ${lowerBoundBroadcast} broadcast), and every person ends knowing all ${n} rumors. The replay of all message payloads confirms every sender transmitted exactly his or her current knowledge.`,
      'Complexity: 2n − 2 messages; if a message carries up to n rumor identifiers, total communication is O(n²) rumor identifiers, while simulation with sets takes O(n²).',
    ],
    javaOutput: [
      `  n = ${n}`,
      ...log.map((l) => `  message ${l}`),
      `  all know all rumors = ${allKnowAll}, messages = ${messages} (2n - 2 = ${target})`,
      `  total rumor copies = ${copies} (n^2 = ${n * n})`,
    ].join('\n'),
  });
}

export const p85: PuzzleLogic<P85Draft, P85Input> = {
  defaultDraft: { n: 5 },
  presets: [
    { label: 'Default n = 5 (8 messages)', draft: { n: 5 } },
    { label: 'Small n = 2 (2 messages)', draft: { n: 2 } },
    { label: 'n = 3 (4 messages)', draft: { n: 3 } },
    { label: 'n = 8 (14 messages)', draft: { n: 8 } },
    { label: 'n = 12 (22 messages)', draft: { n: 12 } },
    { label: 'Trivial n = 1 (0 messages)', draft: { n: 1 } },
  ],
  parse,
  solve,
};
