// Book puzzle 83 — Restricted Tower of Hanoi
// Three pegs Left, Middle, Right. Every move must either place a disk on the
// middle peg or move a disk from the middle peg (so every move touches Middle).
// Minimum number of moves M(n): M(1) = 2, M(n) = 3M(n−1) + 2 → M(n) = 3^n − 1.
// Algorithm solve(k, src, dst) where src and dst are the two outer pegs:
//   if k = 0 return
//   solve(k−1, src, dst)          // move top k−1 from src to dst (through middle)
//   move disk k: src → middle
//   solve(k−1, dst, src)          // move top k−1 back from dst to src
//   move disk k: middle → dst
//   solve(k−1, src, dst)          // move top k−1 from src to dst again
// The trace simulates every disk move on the three pegs and verifies legality.
import type { PuzzleLogic } from '../types';
import type { ViewSpec } from '../bookView';
import { reqInt } from './bookUtil';
import { BookTrace, bookResult, check } from './bookKit';

export type P83Draft = { n: number };
export type P83Input = { n: number };

const NAMES = ['Left', 'Middle', 'Right'] as const;

function parse(draft: P83Draft): P83Input {
  return { n: reqInt(draft.n, 'number of disks n', 1, 8) };
}

function pegsView(pegs: number[][], moving: number | null, moves: number, target: number, label: string, note: string): ViewSpec {
  return {
    kind: 'pegs',
    label,
    pegs: pegs.map((disks, i) => ({ name: NAMES[i], disks: disks.slice() })),
    moving,
    activePegs: moving === null ? [] : [0, 1, 2].filter((i) => pegs[i].includes(moving)),
    stats: [
      { label: 'Moves', value: `${moves} / ${target}` },
      { label: 'Disks on Left', value: pegs[0].length },
      { label: 'Disks on Middle', value: pegs[1].length },
      { label: 'Disks on Right', value: pegs[2].length },
      { label: 'Disks moved total', value: moving ?? '—' },
    ],
    note,
  };
}

function solve(input: P83Input) {
  const n = input.n;
  const tr = new BookTrace();
  const target = Math.pow(3, n) - 1;
  const pegs: number[][] = [
    Array.from({ length: n }, (_, i) => n - i), // bottom → top: n, n-1, …, 1
    [],
    [],
  ];
  let moves = 0;
  let legal = true;
  let everyMoveTouchesMiddle = true;
  let sizeOk = true;
  const log: string[] = [];

  tr.push(
    `${n} disk${n === 1 ? '' : 's'} stacked on the Left peg`,
    pegsView(pegs, null, 0, target, `Initial state: ${n} disk${n === 1 ? '' : 's'} on Left`, `Every move must place a disk on the Middle peg or lift a disk off the Middle peg, so each move touches Middle. No larger disk may ever sit on a smaller one. Target: move the whole tower from Left to Right.`),
    `n = ${n}. The book's recurrence is M(k) = 3M(k−1) + 2 with M(1) = 2, giving M(n) = 3^n − 1 = ${target} moves. Every move goes through the middle peg.`,
    true,
  );

  const move = (from: number, to: number, why: string): void => {
    if (from !== 1 && to !== 1) { legal = false; everyMoveTouchesMiddle = false; }
    if (from === to || pegs[from].length === 0) legal = false;
    const disk = pegs[from].pop();
    if (disk === undefined) { legal = false; return; }
    const below = pegs[to][pegs[to].length - 1];
    if (below !== undefined && below < disk) { legal = false; sizeOk = false; }
    pegs[to].push(disk);
    moves++;
    const fromName = NAMES[from], toName = NAMES[to];
    log.push(`${moves}: disk ${disk} ${fromName} -> ${toName}`);
    // Key frames: first move, every move for n ≤ 2 (8 moves), and the final move are marked important; intermediate frames are sampled for large n.
    tr.push(
      `Move ${moves}: disk ${disk} ${fromName} → ${toName}`,
      pegsView(pegs, disk, moves, target, `Move ${moves} of ${target}`, `${why} Disk ${disk} moves ${fromName} → ${toName}.${below !== undefined && below > disk ? ` It rests on larger disk ${below}.` : ' It lands on an empty peg.'}`),
      `${why} Disk ${disk}: ${fromName} → ${toName}.`,
      moves === 1 || moves === target,
    );
  };

  const hanoi = (k: number, src: number, dst: number): void => {
    if (k === 0) return;
    hanoi(k - 1, src, dst);
    move(src, 1, `Largest of the ${k} disks in this subproblem (disk ${k}) goes to the middle peg so the smaller tower can pass through.`);
    hanoi(k - 1, dst, src);
    move(1, dst, `Disk ${k} leaves the middle peg for its destination while the smaller tower waits on the third peg.`);
    hanoi(k - 1, src, dst);
  };

  hanoi(n, 0, 2);

  const allOnRight = pegs[2].length === n && pegs[0].length === 0 && pegs[1].length === 0;
  const ordered = pegs[2].every((d, i) => i === 0 || pegs[2][i - 1] > d);
  const countOk = moves === target;
  const recurrenceOk = n === 1 ? target === 2 : (() => {
    let m = 2;
    for (let k = 2; k <= n; k++) m = 3 * m + 2;
    return m === target;
  })();

  tr.push(
    `Solved: all ${n} disks on Right in ${moves} = 3^${n} − 1 moves`,
    {
      ...pegsView(pegs, null, moves, target, `Solved: ${n} disk${n === 1 ? '' : 's'} on Right`, `Final state: all disks on Right, largest at the bottom. Every one of the ${moves} moves touched the middle peg, and the move count equals M(${n}) = 3^${n} − 1.`),
      stats: [
        { label: 'Moves', value: moves },
        { label: '3^n − 1', value: target },
        { label: 'All disks on Right', value: allOnRight ? 'yes' : 'NO' },
        { label: 'Every move legal (size rule)', value: legal && sizeOk ? 'yes' : 'NO' },
        { label: 'Every move touches Middle', value: everyMoveTouchesMiddle ? 'yes' : 'NO' },
      ],
    },
    `All ${n} disks are now on the Right peg in correct order after exactly ${moves} = 3^${n} − 1 moves. Each move either placed a disk on Middle or removed one from Middle.`,
    true,
  );

  return bookResult(tr, {
    answer: `${target} moves = 3^${n} − 1 (minimum, every move through the middle peg)`,
    answerLabel: 'Minimum number of moves',
    summary: `Every move must touch the middle peg. To move disk n from Left to Right it must travel Left → Middle → Right. Before the first leg the n−1 smaller disks have to move from Left to Right (M(n−1) moves); before the second leg they must move back from Right to Left (M(n−1) moves); finally they must move Left → Right once more (M(n−1) moves). So M(n) = 3M(n−1) + 2 with M(1) = 2, whose solution is M(n) = 3^n − 1. For n = ${n}: ${moves} moves, verified legal.`,
    checks: [
      check('All n disks are on the Right peg', `${pegs[2].length} / ${n}`, allOnRight),
      check('Disks on Right are in valid size order', pegs[2].join(', '), ordered && pegs[2].length === n),
      check('Every move touched the middle peg', `${moves} moves`, everyMoveTouchesMiddle),
      check('No larger disk was ever placed on a smaller one', legal && sizeOk ? 'legal throughout' : 'violation', legal && sizeOk),
      check('Move count equals 3^n − 1', `${moves} = ${target}`, countOk),
      check('Recurrence M(k) = 3M(k−1) + 2, M(1) = 2 yields the target', `${target}`, recurrenceOk),
    ],
    metrics: [
      { label: 'Disks n', value: n },
      { label: 'Moves (minimum)', value: moves },
      { label: 'Formula 3^n − 1', value: target },
      { label: 'Recurrence M(n−1) term', value: n === 1 ? 2 : 3 * Math.pow(3, n - 1) - 1 },
      { label: 'All on Right', value: allOnRight ? 'yes' : 'no' },
    ],
    explanation: [
      'Disk n (the largest) starts on Left and must end on Right. Because moves can only place a disk on the middle peg or take one off it, the only way for disk n to leave Left is Left → Middle, and its only possible final move is Middle → Right.',
      'While disk n sits on Middle, no smaller disk can be on Middle. So just before disk n moves Left → Middle, all n−1 smaller disks must be stacked on Right — moving them there from Left takes at least M(n−1) moves by the same rule.',
      'Before disk n can move Middle → Right, all n−1 smaller disks must be stacked back on Left, costing at least M(n−1) more moves. After disk n reaches Right, the smaller disks must again travel from Left to Right, costing at least M(n−1) moves.',
      'Thus M(n) ≥ 3M(n−1) + 2. The recursion solve(k, src, dst) achieves exactly this: solve(k−1, src, dst), move disk k src → Middle, solve(k−1, dst, src), move disk k Middle → dst, solve(k−1, src, dst). The three sub-solves are on the two outer pegs, with Middle acting as the transit peg throughout, so every move still touches Middle.',
      'Base case: n = 1 needs exactly two moves, Left → Middle → Right, so M(1) = 2.',
      'Solving the recurrence: list M(1) = 2 = 3¹ − 1; if M(k−1) = 3^(k−1) − 1 then M(k) = 3(3^(k−1) − 1) + 2 = 3^k − 1. By induction M(n) = 3^n − 1 for all n ≥ 1.',
      `For n = ${n}: M(${n}) = 3^${n} − 1 = ${target}. The simulation made ${moves} moves, every one involving the middle peg; at the end all disks sit ordered on Right.`,
      'Legality check: the recursion only ever separates disks by whole smaller towers, and each direct move puts disk k onto an empty middle peg or onto destination peg whose top disk is larger (disk k is the largest in the current subproblem), so the size rule is never violated.',
      'Complexity: 3^n − 1 moves, each O(1) to simulate, so time and output size Θ(3^n); for n = 8 that is 6,560 moves. Longer traces are decimated by the trace collector while totalSteps keeps the exact count.',
    ],
    javaOutput: [
      `  n = ${n}`,
      ...(moves <= 40 ? log.map((l) => `  move ${l}`) : [...log.slice(0, 14).map((l) => `  move ${l}`), `  ... (${moves - 24} moves omitted) ...`, ...log.slice(-10).map((l) => `  move ${l}`)]),
      `  moves = ${moves} (3^${n} - 1 = ${target})`,
      `  all disks on Right = ${allOnRight}, legal = ${legal && sizeOk}, every move touches Middle = ${everyMoveTouchesMiddle}`,
    ].join('\n'),
  });
}

export const p83: PuzzleLogic<P83Draft, P83Input> = {
  defaultDraft: { n: 4 },
  presets: [
    { label: 'Default n = 4 (80 moves = 3⁴ − 1)', draft: { n: 4 } },
    { label: 'Smallest n = 1 (2 moves)', draft: { n: 1 } },
    { label: 'Book-sized n = 3 (26 moves)', draft: { n: 3 } },
    { label: 'n = 5 (242 moves, sampled trace)', draft: { n: 5 } },
    { label: 'n = 8 (6,560 moves, sampled trace)', draft: { n: 8 } },
  ],
  parse,
  solve,
};
