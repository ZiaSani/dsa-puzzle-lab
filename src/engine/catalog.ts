import type { ComponentType } from 'react';
import type { PuzzleLogic } from './types';
import { p01 } from './puzzles/p01';
import { p02 } from './puzzles/p02';
import { p03 } from './puzzles/p03';
import { p04 } from './puzzles/p04';
import { p05 } from './puzzles/p05';
import { p06 } from './puzzles/p06';
import { p07 } from './puzzles/p07';
import { p08 } from './puzzles/p08';
import { p09 } from './puzzles/p09';
import { p10 } from './puzzles/p10';
import { p11 } from './puzzles/p11';
import { p12 } from './puzzles/p12';
import { p13 } from './puzzles/p13';
import { p14 } from './puzzles/p14';
import { p15 } from './puzzles/p15';
import { p16 } from './puzzles/p16';
import { p17 } from './puzzles/p17';
import { p18 } from './puzzles/p18';
import { p19 } from './puzzles/p19';
import { p20 } from './puzzles/p20';
import { p21 } from './puzzles/p21';
import { p22 } from './puzzles/p22';
import { p23 } from './puzzles/p23';
import { p24 } from './puzzles/p24';
import { p25 } from './puzzles/p25';
import { p26 } from './puzzles/p26';
import { p27 } from './puzzles/p27';
import { p28 } from './puzzles/p28';
import { p29 } from './puzzles/p29';
import { p30 } from './puzzles/p30';

export { CATEGORIES, CATEGORY_MAP } from './categories';
export type { CategoryId, CategoryInfo, Difficulty } from './categories';
import type { CategoryId, Difficulty } from './categories';
import { categoryCounts as countCategories } from './categories';

export type LearnContent = {
  what: string;
  how: string[];
  why: string;
  mistakes: string[];
};

export type PuzzleMeta = {
  id: number;
  slug: string;
  title: string;
  category: CategoryId;
  difficulty: Difficulty;
  tagline: string;
  statement: string;
  objective: string;
  algorithm: string;
  concept: string;
  sourceMethod: string;
  timeComplexity: string;
  spaceComplexity: string;
  inputs: string;
  fixedInput: boolean;
  sourceNotes: string[];
  learn: LearnContent;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  logic: PuzzleLogic<any, any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  visualizer: ComponentType<{ state: any; frame?: any }>;
};

export type PuzzleMetaNoViz = Omit<PuzzleMeta, 'visualizer'>;

const META: PuzzleMetaNoViz[] = [
  {
    id: 1,
    slug: 'wolf-goat-cabbage',
    title: 'A Wolf, a Goat, and a Cabbage',
    category: 'graph',
    difficulty: 'Warm-up',
    tagline: 'Ferry a wolf, a goat and a cabbage across a river without leaving a dangerous pair alone.',
    statement:
      'A farmer is on the left bank with a wolf, a goat and a cabbage. The boat carries the farmer plus at most one of the three. If the farmer is away from a bank, the wolf eats the goat and the goat eats the cabbage. What is the minimum number of crossings needed to bring everything safely to the right bank?',
    objective: 'Encode every configuration as a bitmask, search the state graph breadth-first and recover the shortest safe sequence of crossings.',
    algorithm: 'Breadth-first search over a 4-bit state space (farmer, wolf, goat, cabbage). From each state try the four loads {alone, cabbage, goat, wolf}, keep only safe states, and stop when the goal state is dequeued.',
    concept: 'State-space search · Breadth-first search',
    sourceMethod: 'solveWolfGoatCabbage(), isSafeRiverState(), formatRiverState()',
    timeComplexity: 'O(2⁴ · 4) — 16 states, at most 4 candidate loads each: effectively constant.',
    spaceComplexity: 'O(2⁴) for the visited/parent arrays and the BFS queue.',
    inputs: 'Fixed puzzle: the original Java hardcodes the wolf, goat and cabbage. No editable inputs.',
    fixedInput: true,
    sourceNotes: [
      'Preserved as-is: 4-bit mask M=8, W=4, G=2, C=1 (0 = left bank, 1 = right bank), load order {none, cabbage, goat, wolf}, and the safety test !(W==G && M!=W) && !(G==C && M!=G).',
      'The app adds step titles and per-move explanations around the same BFS; the answer (7 crossings) and all 8 states match the Java output.',
    ],
    learn: {
      what: 'Breadth-first search explores a graph in order of distance from the start. Here every vertex is a safe river configuration and every edge is one legal boat trip.',
      how: [
        'Encode who is on the right bank with four bits: bit 3 farmer, bit 2 wolf, bit 1 goat, bit 0 cabbage. 0000 is the start, 1111 is the goal.',
        'Put the start state in a queue and mark it visited. Repeatedly dequeue the front state.',
        'For each of the four loads, a passenger can only travel if it is on the boat’s side. The next state flips the farmer bit and the passenger bit.',
        'Reject a next state when the wolf and goat, or goat and cabbage, are together without the farmer. Otherwise, if it was never visited, record its parent and append it to the queue.',
        'When the goal state is dequeued, follow parent pointers back to the start to print the crossing sequence.',
      ],
      why: 'BFS visits states in non-decreasing number of crossings, so the first time the goal is found it is guaranteed to be a shortest path. The bitmask makes safety checking a single pure function and gives at most 16 states to explore.',
      mistakes: [
        'Forgetting the farmer bit when checking safety — the wolf and goat may be alone together only if the farmer is not there.',
        'Allowing an empty boat when the farmer is on the wrong bank, or letting a passenger travel from the bank it is not on.',
        'Using DFS: the first solution found might not use the minimum number of crossings.',
        'Marking a state visited only when it is dequeued instead of when it is enqueued — this can enqueue duplicates.',
      ],
    },
    logic: p01,
  },
  {
    id: 2,
    slug: 'glove-selection',
    title: 'Glove Selection',
    category: 'math',
    difficulty: 'Warm-up',
    tagline: 'Pigeonhole principle in a dark room: how many gloves must you draw to guarantee a matching pair?',
    statement:
      'A drawer contains gloves in several colours (the original Java sample has 5, 3 and 2 pairs of three colours). You draw gloves blindly. (a) How many gloves guarantee at least one matching pair? (b) How many guarantee one matching pair of every colour?',
    objective: 'Count the largest draw that avoids the target, then add one — and express both answers as closed formulas.',
    algorithm: 'Pigeonhole worst-case analysis: (a) totalPairs + 1; (b) totalGloves − minPairs + 1. The Java loop sums the pair counts and finds the smallest colour count.',
    concept: 'Pigeonhole principle · Worst-case adversarial counting',
    sourceMethod: 'solveGloveSelection()',
    timeComplexity: 'O(c) for c colours — a single pass over the pair counts.',
    spaceComplexity: 'O(c) to hold the colour counts.',
    inputs: 'Editable: 1–8 colour counts (pairs per colour), default 5, 3, 2.',
    fixedInput: false,
    sourceNotes: [
      'The Java array {5, 3, 2} is exposed as editable counts; the accumulator loop and both formulas totalPairs + 1 and totalGloves − minPairs + 1 are unchanged.',
      'minPairs is initialised to pairs[0] just like the Java; with one colour both answers coincide with the common-sense results (1 glove for a pair of that colour, totalGloves − pairs + 1 = pairs + 1).',
    ],
    learn: {
      what: 'The pigeonhole principle says that if more objects than categories are placed into categories, some category receives at least two. Handedness (left/right) is the hidden category here.',
      how: [
        'Compute totalPairs = sum of pairs and totalGloves = 2 × totalPairs.',
        '(a) An adversary can draw one hand (say all left gloves) from every colour: totalPairs gloves and still no matching pair. The next glove must be a right glove matching one of them → totalPairs + 1.',
        '(b) To avoid a pair of the smallest colour, the adversary draws everything else and only one hand of that colour: totalGloves − 2·minPairs + minPairs = totalGloves − minPairs gloves. One more forces a pair there → totalGloves − minPairs + 1.',
        'The Java loop performs exactly these two accumulations and prints both numbers.',
      ],
      why: 'Pigeonhole arguments are tight: the "worst draw" is an explicit adversarial construction that achieves the bound minus one, and the next object cannot avoid the target. That proves both necessity and sufficiency without listing any draws.',
      mistakes: [
        'Thinking 2 × colours + 1 gloves suffice for part (a) — handedness, not colour, is the category that must repeat.',
        'For part (b), subtracting the full minPairs instead of using the worst draw that leaves one hand undrawn (only one hand gives the −minPairs term; then add 1).',
        'Forgetting that each colour has exactly two hands per pair: a pair is a left and a right glove of the same colour.',
      ],
    },
    logic: p02,
  },
  {
    id: 3,
    slug: 'rectangle-dissection',
    title: 'Rectangle Dissection',
    category: 'matrix',
    difficulty: 'Warm-up',
    tagline: 'Turn one rectangle into n right triangles with exactly n − 1 straight cuts — for every n > 1.',
    statement:
      'Given an integer n > 1, show how to dissect a rectangle into exactly n right triangles using straight cuts. The Java sample prints the dissection steps for n = 7.',
    objective: 'Prove the construction works for every n > 1 and simulate the growing triangle count step by step.',
    algorithm: 'Decrease-by-one constructive induction: one diagonal cut makes 2 right triangles; each further altitude-to-hypotenuse cut on an existing right triangle splits it into two, adding exactly one triangle.',
    concept: 'Decrease-by-one · Mathematical induction (construction)',
    sourceMethod: 'solveRectangleDissection()',
    timeComplexity: 'O(n) loop iterations, one per cut.',
    spaceComplexity: 'O(1) — only the step and triangle counters.',
    inputs: 'Editable: n (whole number, 2–24 in this interactive), default 7 as in Java.',
    fixedInput: false,
    sourceNotes: [
      'The Java loop `for (step = 2; step < n; step++)` and its two print formats are copied exactly; n was hardcoded to 7 and is now an input.',
      'The Java comment calls the second cut “altitude-to-hypotenuse”; geometrically the altitude from the right angle to the hypotenuse splits a right triangle into two smaller right triangles similar to the original.',
    ],
    learn: {
      what: 'A constructive induction that builds a dissection into n right triangles by taking a dissection with one fewer triangle and applying a single local cut.',
      how: [
        'Base step: one straight diagonal of the rectangle produces 2 right triangles.',
        'Inductive step: take any existing right triangle and drop the altitude from its right angle onto its hypotenuse. The altitude divides it into two right triangles (similar to the original).',
        'One triangle becomes two → the total count rises by exactly 1.',
        'Repeat n − 2 more times after the diagonal: 2 + (n − 2) = n triangles, using 1 + (n − 2) = n − 1 cuts.',
      ],
      why: 'The altitude construction is always possible because every right triangle has a unique altitude to its hypotenuse. The count argument (each cut adds exactly one piece) gives the exact number of cuts, not just an upper bound.',
      mistakes: [
        'Starting with the diagonal cut as a “step” that adds 2 instead of realising it creates the first 2 triangles.',
        'Assuming an arbitrary straight cut through a triangle always splits it into right triangles — only the altitude to the hypotenuse does.',
        'Using n − 1 altitude cuts after the diagonal, which would give n + 1 triangles.',
      ],
    },
    logic: p03,
  },
  {
    id: 4,
    slug: 'ferrying-soldiers',
    title: 'Ferrying Soldiers',
    category: 'greedy',
    difficulty: 'Warm-up',
    tagline: 'Two boatmen, one boat and n soldiers — how many shore-to-shore trips does the shuttle take?',
    statement:
      'A group of n soldiers must cross a river. The boat holds one soldier or two boatmen. Only the two boatmen can operate the boat. Each cycle uses four shore-to-shore trips to move one soldier across and bring the boat back. What is the total number of trips?',
    objective: 'Simulate the shuttle cycle, track soldiers crossed and remaining, and derive the 4n count.',
    algorithm: 'Decrease-by-one simulation: while soldiers remain, add 4 trips, move one soldier over, decrease remaining. The loop invariant is crossed + remaining = n and trips = 4 × crossed.',
    concept: 'Simulation · Loop invariant',
    sourceMethod: 'solveSoldierFerrying()',
    timeComplexity: 'O(n) loop iterations (one per soldier), O(1) per iteration.',
    spaceComplexity: 'O(1) counters; the original prints only cycles 1, 2 and n.',
    inputs: 'Editable: number of soldiers n (1–400), default 25 as in Java.',
    fixedInput: false,
    sourceNotes: [
      'Source quirk preserved: the original loop adds 4 trips before decrementing soldiersLeft, so even the last soldier is charged 4 trips; the printed total is always 4n (100 for n = 25). A physical last cycle would need fewer trips, but this app reports exactly what the Java computes.',
      'The Java prints only cycles 1, 2 and the final cycle; the interactive trace shows every simulated cycle while the Java output panel keeps the original filter.',
    ],
    learn: {
      what: 'A one-pass simulation whose loop invariant proves the final count without enumerating every individual boat trip.',
      how: [
        'One cycle: both boatmen cross (trip 1), one boatman returns with the boat (trip 2), one soldier crosses alone (trip 3), the boatman returns the boat (trip 4).',
        'Net effect of the cycle: exactly one soldier is delivered and the boat is back on the starting bank. Cost: 4 shore-to-shore trips.',
        'The while loop repeats until soldiersLeft = 0. The Java code adds 4 to trips before decrementing, so the final cycle is also counted as 4 trips.',
        'Invariant after every iteration: soldiersCrossed + soldiersLeft = n, and trips = 4 × soldiersCrossed. At the end soldiersCrossed = n, hence trips = 4n.',
      ],
      why: 'The invariant turns a simulation into a proof: the relation holds initially, is preserved by each cycle, and at termination forces the total. It also explains why the answer is linear in n.',
      mistakes: [
        'Trying to count trips for the final soldier individually and getting 4n − 2 or 4n − 3 — the Java loop charges 4 per cycle including the last; that behaviour is intentionally preserved.',
        'Forgetting that a boatman has to bring the boat back after the soldier crosses.',
        'Using only 2 trips per soldier (which would leave the boat on the wrong bank for the next soldier).',
      ],
    },
    logic: p04,
  },
  {
    id: 5,
    slug: 'row-column-exchanges',
    title: 'Row and Column Exchanges',
    category: 'matrix',
    difficulty: 'Intermediate',
    tagline: 'Can a shuffled 4×4 grid be reached from 1..16 using only whole-row and whole-column swaps?',
    statement:
      'Starting from a 4 × 4 grid filled row-major with 1..16, you may exchange whole rows and whole columns any number of times. Given a target arrangement, decide whether it is reachable. The original Java tests a fixed target and prints NO for both row and column invariants.',
    objective: 'Find invariants preserved by row and column exchanges, then test whether both hold for the target grid.',
    algorithm: 'Row-set and column-set invariance (sameLineSets): for each row (then each column), read the four values, sort them ascending, store the sorted line as a string, sort the four strings and compare the original’s list with the target’s list.',
    concept: 'Invariants · Multisets of sorted lines',
    sourceMethod: 'solveRowColumnExchanges(), sameLineSets()',
    timeComplexity: 'O(n² log n) for an n × n grid — here 4 × 4, so 8 lines of 4 values to sort.',
    spaceComplexity: 'O(n²) to store the line signatures.',
    inputs: 'Editable: the 4 × 4 target grid. It must be a permutation of 1–16. Default is the Java target; presets include a YES case and a row-swap-only case.',
    fixedInput: false,
    sourceNotes: [
      'The original grid 1..16 and the Java target grid are unchanged; only the target is editable here so the sameLineSets() check can be tested on YES and NO cases.',
      'The sorted-signature comparison mirrors the Java helper (sort each line, store as string, sort the lists of strings, compare with equals). For example [4, 2, 3, 1] sorts to "[1, 2, 3, 4]".',
    ],
    learn: {
      what: 'An invariant is a property that never changes under the allowed operations. If the target violates an invariant, it is unreachable.',
      how: [
        'Row exchanges only reorder which row sits where; the multiset of the four row value-sets is unchanged.',
        'Column exchanges shuffle values inside every row, so they do not change the row value-sets either. Hence the multiset of sorted row sets is invariant under both operations.',
        'By symmetry, the multiset of sorted column sets is also invariant under both operations.',
        'For each of the two signatures, sort each line of the original and of the target, sort the four resulting strings and compare. If either multiset differs, the answer is NO.',
      ],
      why: 'This is a necessary condition; for row/column exchanges it is also sufficient (you can permute rows to match the shared row sets and then columns to fix the positions — the target is reachable exactly when both invariants match).',
      mistakes: [
        'Comparing rows in place instead of as a multiset — the row order may have been permuted by row exchanges.',
        'Testing only rows, or only columns: the Java checks both and requires both to match.',
        'Comparing sorted rows position by position instead of sorting the list of strings — e.g. [1,2,3,4] and [4,3,2,1] have the same sorted signature.',
        'Forgetting that target cells must form a permutation of the same 16 values.',
      ],
    },
    logic: p05,
  },
  {
    id: 6,
    slug: 'finger-count',
    title: 'Predicting a Finger Count',
    category: 'math',
    difficulty: 'Warm-up',
    tagline: 'Count 1..n bouncing thumb → little finger → thumb. Where does the count land?',
    statement:
      'Counting on one hand: 1 = thumb, 2 = first (index) finger, 3 = middle, 4 = ring, 5 = little finger, then bounce back 6 = ring, 7 = middle, 8 = first, 9 = thumb, 10 = first, and so on. Which finger is count n? The Java sample answers for n = 1000.',
    objective: 'Combine a period-8 lookup table with a direct simulation of the bouncing finger and confirm both agree.',
    algorithm: 'Cycle lookup: n mod 8 indexes an 8-entry cycle table (period 8). Also simulate pos/dir starting at pos = 0, dir = +1, flipping direction at pos 4 (little) and pos 0 (thumb).',
    concept: 'Cyclic periodicity · Modulo arithmetic',
    sourceMethod: 'solveFingerCounting()',
    timeComplexity: 'O(n) for the simulation loop and O(1) for the formula — the sample runs 999 moves.',
    spaceComplexity: 'O(1) — two pointers and an 8-entry table.',
    inputs: 'Editable: count n (1–1000), default 1000 as in Java.',
    fixedInput: false,
    sourceNotes: [
      'The original prints a literal label "1000 mod 8" even if the count changed; the translation prints the actual value of n so custom counts read correctly. For n = 1000 the output is identical.',
      'The table has 8 entries (mod 8 = 0..7). n = 8 gives the same finger as n = 0 → first finger; the simulation confirms.',
    ],
    learn: {
      what: 'A bouncing walk on the five fingers is periodic: after 8 counts the position and direction repeat.',
      how: [
        'Start at pos 0 (thumb) with direction +1. Count 1 is the thumb itself.',
        'For each next count, pos += dir. Whenever pos hits 4 (little finger) or 0 (thumb), reverse the direction.',
        'Finger indices over one period: 0, 1, 2, 3, 4, 3, 2, 1 → then 0 again. That is a cycle of length 8.',
        'So count n lands on entry n mod 8 of the cycle table: 0 → First finger (moving from middle), 1 → … The direct simulation runs the same n − 1 moves and must land on the same finger and direction.',
      ],
      why: 'Recognising periodicity turns an O(n) simulation into O(1) arithmetic. The Java program does both and prints both results, which is a self-check that the period is really 8.',
      mistakes: [
        'Using n mod 8 directly as the finger index — index 0 is the thumb only at count 1; after one bounce the direction matters, which is why index 0 of the cycle is the first finger.',
        'Flipping direction when moving *into* the end finger instead of after arriving at it.',
        'Off-by-one: count 1 is the thumb without any move, so the loop runs n − 1 moves, not n.',
      ],
    },
    logic: p06,
  },
  {
    id: 7,
    slug: 'bridge-crossing',
    title: 'Bridge Crossing at Night',
    category: 'graph',
    difficulty: 'Advanced',
    tagline: 'Four people, one torch, at most two on the bridge: can everyone cross in 17 minutes?',
    statement:
      'People with crossing times 1, 2, 5 and 10 minutes must cross a bridge at night. A pair moves at the slower person’s pace. Only the torch lets people walk, and the bridge holds at most two. Can all four cross in 17 minutes? The Java sample uses Dijkstra’s algorithm to find the optimal time and trip list.',
    objective: 'Model (who is across, torch side) as a state and run Dijkstra’s algorithm with single and pair crossings as weighted edges.',
    algorithm: 'Min-heap Dijkstra over states (crossedMask << 1) | torchSide. For each settled state, relax every valid single and pair crossing coming from the torch’s side with cost = person or max pair time; stale heap entries are skipped.',
    concept: 'Dijkstra’s algorithm · Implicit state graphs',
    sourceMethod: 'solveBridgeCrossing()',
    timeComplexity: 'O((n + n²) · 2^(n+1) · log(2^(n+1))) with n people — each state relaxes O(n²) moves and the heap holds up to 2^(n+1) entries.',
    spaceComplexity: 'O(2^(n+1)) for dist, parent, move descriptions and the heap.',
    inputs: 'Editable: 2–5 crossing times in minutes, default 1, 2, 5, 10.',
    fixedInput: false,
    sourceNotes: [
      'The original hardcodes {1, 2, 5, 10} and the comparison with 17 minutes, and prints "(greedy gives 19 min)" only for those four times. Custom crossing times run the identical Dijkstra search without that sentence.',
      'The Java moveDescription strings ("-> Person(1m) [1 min]", "-> Persons(5m, 10m) [10 min]") are reproduced verbatim; the priority queue is an array binary min-heap with stale-entry skipping, as in Java.',
    ],
    learn: {
      what: 'Dijkstra’s algorithm finds shortest paths in a graph with non-negative edge weights. The “graph” here is implicit: vertices are states of who is across and where the torch is.',
      how: [
        'Encode a state as (crossedMask << 1) | torchSide: bits 1..n say which people are on the far bank; the lowest bit is 1 when the torch is on the far bank. Start state 0 (nobody across, torch here), goal (allMask << 1) | 1.',
        'From a state, the torch side determines which people may leave. Generate every single person and every pair on that side; the edge cost is that person’s time or the maximum of the pair’s times, and the next state is the resulting (mask, torch flipped).',
        'Push (cost, state) on the min-heap; when popped with cost > dist[state], skip it as stale. Otherwise the state is settled at its optimal distance.',
        'Relax outgoing edges: if dist[state] + weight < dist[next], update dist, record the parent state and the move description, and push the next state.',
        'Stop when the goal state is settled, then follow parent pointers back to state 0 to list the trips in order.',
      ],
      why: 'All crossing times are positive, so Dijkstra settles states in non-decreasing total time; the first time the goal is popped its distance is optimal. A naive greedy (fastest person escorts everyone) takes 19 minutes here, while the optimal plan sends 5 and 10 together and uses 1 and 2 as torch shuttles for 17.',
      mistakes: [
        'Using BFS (counting trips) instead of Dijkstra — the objective is total time, and edges have different weights.',
        'Allowing a person to cross from the bank the torch is not on, or letting a pair that walks at max(a, b) be charged a + b.',
        'Forgetting to flip the torch bit in the next state — without it, the same side would move again.',
        'Forgetting the stale-entry check when popping from the heap, or not recording the parent move for each improved state.',
      ],
    },
    logic: p07,
  },
  {
    id: 8,
    slug: 'jigsaw-assembly',
    title: 'Jigsaw Puzzle Assembly',
    category: 'greedy',
    difficulty: 'Warm-up',
    tagline: 'n separate jigsaw sections — what is the minimum number of joins to make one picture?',
    statement:
      'A jigsaw puzzle is delivered as n separate sections on a table. A move joins two sections into one. What is the minimum number of moves needed to obtain a single assembled picture? The Java sample starts with 500 sections.',
    objective: 'Prove the lower bound of n − 1 joins and show that simply joining any two sections achieves it.',
    algorithm: 'Decrease-by-one simulation / invariant: each join reduces the number of sections by exactly 1, so repeating until one section remains takes n − 1 moves.',
    concept: 'Invariant (sections + moves) · Lower bound matching construction',
    sourceMethod: 'solveJigsawAssembly()',
    timeComplexity: 'O(n) loop iterations (499 for the default) — the trace is sampled for large n.',
    spaceComplexity: 'O(1) counters.',
    inputs: 'Editable: number of sections n (2–2000), default 500 as in Java.',
    fixedInput: false,
    sourceNotes: [
      'The Java print hardcodes "Initial: 500"; the translation prints the actual n. For n = 500 the output is identical.',
      'For very large n the trace is sampled (the call out explains this), but the minimum-moves count is computed by the same loop for every n.',
    ],
    learn: {
      what: 'A counting invariant: track how many separate sections remain after each join.',
      how: [
        'Initially there are n sections. A join takes two sections and replaces them with one, so the section count drops by exactly 1.',
        'After k joins there are n − k sections. To reach 1 section we need n − k = 1, i.e. k = n − 1. This is a lower bound: no move can reduce the count by more than 1.',
        'It is achievable: always join any two current sections. After n − 1 joins only one section remains.',
        'The Java while loop literally does this: while piecesRemaining > 1, decrement it and increment numberOfMoves.',
      ],
      why: 'Many optimisation puzzles are solved by matching a lower bound with a construction. Here both sides are simple: the invariant says “at least n − 1”, the greedy join says “at most n − 1”.',
      mistakes: [
        'Guessing n − 1 without a proof — the invariant is the proof that joins cannot be saved by joining more than two sections at once.',
        'Using n joins because you count the final merge twice, or n/2 joins by assuming parallel merging.',
        'Mixing up the number of moves with the number of remaining sections.',
      ],
    },
    logic: p08,
  },
  {
    id: 9,
    slug: 'mental-arithmetic',
    title: 'Mental Arithmetic',
    category: 'math',
    difficulty: 'Intermediate',
    tagline: 'Sum an n × n table whose cell (r, c) is r + c + 1 — three ways, one answer.',
    statement:
      'A table has n rows and n columns; cell (r, c) (0-based) holds r + c + 1. Find the sum of all entries of the n × n table. The Java sample computes it for n = 10 with three methods: Gauss pairing, a row-sum formula and direct addition, to cross-check.',
    objective: 'Derive and compare three computation methods for the same sum, showing the result is n³.',
    algorithm: 'Gauss pairing of mirror cells (r, c) and (c, r) plus diagonal cells; row method using firstRow = n(n+1)/2 with arithmetic-progression rows; direct double-loop summation as verification.',
    concept: 'Gauss pairing · Closed-form summation',
    sourceMethod: 'solveMentalArithmetic()',
    timeComplexity: 'O(n²) for the Gauss pair loops and the direct double loop; the row formula part is O(n).',
    spaceComplexity: 'O(1) — only running sums.',
    inputs: 'Editable: table size n (1–12), default 10 as in Java.',
    fixedInput: false,
    sourceNotes: [
      'Original: gaussSum = ((n*n - n) / 2) * 20 + n * 10. The constants 20 and 10 are 2n and n only for n = 10. For other n the translation uses the general expression ((n² − n)/2) × 2n + n²; for n = 10 it is identical (45 × 20 + 100 = 1000) and equals the original output.',
      'Row method and the direct double-loop sum are untouched. All three give n³; for n = 10 that is 1000.',
    ],
    learn: {
      what: 'The same sum can be computed by recognising symmetry (Gauss pairing), by summing rows with a formula, or by brute force — cross-checking builds confidence and shows the closed form.',
      how: [
        'Table entry at row r, column c is r + c + 1. For every off-diagonal pair (r, c) and (c, r) the two values are equal, so the pair contributes 2(r + c + 1).',
        'Gauss pairing multiplies the number of unordered pairs (n² − n)/2 by the average pair sum 2n + ... — in closed form: ((n² − n)/2) × 2n + n² (diagonal cells 1, 3, 5, … sum to n²).',
        'Row method: the first row sums to n(n+1)/2; every next row adds 1 to each of its n entries, so row r sums to firstRow + n·r. Summing r = 0..n−1 gives n·firstRow + n·n(n−1)/2.',
        'Direct double loop adds r + c + 1 for every cell as a ground-truth check.',
      ],
      why: 'Gauss pairing halves the work by exploiting symmetry; the row method avoids per-cell work entirely. The direct loop is O(n²) but simple, so running all three and demanding equality catches algebra mistakes.',
      mistakes: [
        'Using the Java constants 20 and 10 for n ≠ 10 — they were derived from n = 10 and break other table sizes.',
        'Forgetting the diagonal in Gauss pairing (it is not part of any off-diagonal pair) or pairing each pair twice.',
        'In the row method, applying n·r to every row including row 0 incorrectly, or mixing up firstRow for the first row with n².',
        'Integer-division slip: (n² − n) is always even, but n(n − 1)/2 must be evaluated as a whole.',
      ],
    },
    logic: p09,
  },
  {
    id: 10,
    slug: 'fake-coin-eight',
    title: 'A Fake Among Eight Coins',
    category: 'searching',
    difficulty: 'Intermediate',
    tagline: 'One of eight coins is lighter. A balance scale has three outcomes per weighing — how many weighings guarantee finding it?',
    statement:
      'Eight coins look identical; exactly one is lighter than the other seven. You may use a balance scale. What is the minimum number of weighings that guarantees identifying the fake, and what is the strategy? The Java sample tests every possible position 1..8.',
    objective: 'Build a 3-way decision tree, count the information needed (3² ≥ 8) and verify a two-weighing strategy for every fake position.',
    algorithm: 'Decrease by a factor of 3: weigh coins 1–3 against 4–6. If balanced, the fake is #7 or #8 and weigh #7 vs #8; otherwise the lighter pan holds the fake among three coins, weigh two of them (the third is the fake if they balance).',
    concept: 'Decision trees · Information-theoretic lower bounds',
    sourceMethod: 'solveFakeCoinSearch(), findLighterAmongEight(int[] w)',
    timeComplexity: 'O(1) per candidate — at most 2 weighings per run; the default loop runs 8 candidates.',
    spaceComplexity: 'O(1) — a weights array of 8 entries plus a few indices.',
    inputs: 'Editable: test all 8 positions (default, identical to Java) or a single fake coin position 1–8.',
    fixedInput: false,
    sourceNotes: [
      'The Java helper findLighterAmongEight(weights) computes both weighings directly from the synthetic weights array. The app uses the same branch structure and displays the weighings as balance-scale outcomes; the found index and weighing count match the helper exactly (always 2 weighings).',
      'Single-coin mode is an interactive addition for exploring one branch of the decision tree; in that mode only the tested fake position is simulated, and "Minimum guaranteed weighings: 2" is still the worst case for the full tree as in Java.',
    ],
    learn: {
      what: 'A balance scale has three possible outcomes per weighing (left lighter, right lighter, balanced). A decision tree with depth k can distinguish at most 3^k situations.',
      how: [
        'Count: 8 possible fake positions; one weighing distinguishes at most 3 < 8, so at least 2 weighings are necessary (3² = 9 ≥ 8).',
        'Weighing 1: coins 1, 2, 3 against 4, 5, 6. If they balance, coins 1–6 are genuine and the fake is #7 or #8; weighing 2 compares #7 and #8.',
        'If one pan is lighter, the fake is among its three coins. Let base be the first index of that group (0 or 3). Weigh base against base + 1: if they balance the fake is base + 2, otherwise the lighter one is the fake.',
        'Every path uses exactly 2 weighings, and the strategy identifies every possible fake. The Java program loops over all 8 positions and prints found #k for each.',
      ],
      why: 'The information bound (3^k ≥ 8 → k ≥ 2) proves no strategy can use 1 weighing; the explicit decision tree proves 2 are enough. This "lower bound meets construction" pattern is the core of optimal search-tree puzzles.',
      mistakes: [
        'Claiming 1 weighing suffices because 8 > 3 — the scale has only 3 outcomes.',
        'After an unbalanced first weighing, comparing all three coins at once in a second weighing instead of two coins (a balance scale only compares equal-size groups; base vs base+1 leaves the third as the default if they balance).',
        'In the balanced branch, re-weighing coins 1–3 against 4–6 (now known genuine) gives no information about #7 vs #8; compare #7 and #8 instead.',
        'Assuming the fake could be heavier: the problem states it is lighter, so the lighter pan always contains the fake.',
      ],
    },
    logic: p10,
  },
  {
    id: 11,
    slug: 'fake-coin-stacks',
    title: 'A Stack of Fake Coins',
    category: 'math',
    difficulty: 'Intermediate',
    tagline: 'Ten stacks, one weighing: sample 1, 2, …, 10 coins to turn the scale into a number line.',
    statement:
      'There are 10 stacks of coins; all coins in nine stacks are genuine (10 g each) and all coins in one stack are fake (11 g each, or a different known weight). With a single weighing on a digital scale, how do you identify the fake stack? The Java program verifies the method for each stack 1..10.',
    objective: 'Encode the stack index as a weighted sum by taking different numbers of coins from each stack, then decode it with one division.',
    algorithm: 'Representation change: take s coins from stack s and weigh them once. expected = genuine × (stacks(stacks+1)/2); (measured − expected) / (fake − genuine) equals the fake stack index.',
    concept: 'Representation change · Weighted sums',
    sourceMethod: 'solveFakeCoinStacks()',
    timeComplexity: 'O(stacks²) in the Java verification loop (summing s for each candidate stack), O(stacks) with the closed form.',
    spaceComplexity: 'O(stacks) results.',
    inputs: 'Editable: number of stacks (2–15), genuine coin weight and fake coin weight (1–100 g, different), default stacks 10, genuine 10, fake 11.',
    fixedInput: false,
    sourceNotes: [
      'The Java loop over fs = 1..stacks computing measured = Σ s·(s == fs ? fake : genuine) and id = (measured − expected) / (fake − genuine) is preserved exactly; weights are configurable and the fake may be lighter or heavier as long as fake ≠ genuine.',
      'The original prints "Fake stack #fs -> measuredg -> identified #id" for every stack; the interactive shows the same lines.',
    ],
    learn: {
      what: 'Instead of one weighing per stack, make the total weight depend on which stack is fake by taking a different number of coins from each stack.',
      how: [
        'Label stacks 1..10. Take 1 coin from stack 1, 2 from stack 2, …, 10 from stack 10. Total coins = 55.',
        'If all were genuine the weight would be expected = 10 × 55 = 550 g.',
        'If stack fs is fake with coins 1 g heavier, exactly fs of the weighed coins are fake → measured = 550 + fs grams.',
        'So fs = (measured − expected) / (fake − genuine) = (measured − 550) / 1. One weighing and one division identify the stack; the Java loop confirms this for every fs.',
      ],
      why: 'The sampled coin counts act like positional digits in a mixed-radix code. Any single weighing of a digital scale has a large numeric range, so encode the answer in the total weight rather than in which pan is heavier.',
      mistakes: [
        'Taking the same number of coins from each stack — then the excess only tells you *whether* there is a fake, not which stack.',
        'Forgetting to subtract the all-genuine expectation before dividing.',
        'Dividing by the fake weight instead of the difference (fake − genuine).',
        'When the fake is lighter (fake < genuine), forgetting the excess is negative — and that the true fake stack index is still positive.',
      ],
    },
    logic: p11,
  },
  {
    id: 12,
    slug: 'questionable-tiling',
    title: 'Questionable Tiling',
    category: 'backtracking',
    difficulty: 'Advanced',
    tagline: 'Tile an 8×8 board with 1×2 dominoes so that no four cells form a 2×2 square. Possible?',
    statement:
      'Can an 8 × 8 board be tiled with 1 × 2 dominoes such that no four cells forming a 2 × 2 square are covered by two dominoes (i.e. no 2 × 2 block is fully tiled within itself)? Answer for the sample board in the Java program.',
    objective: 'Use backtracking over domino placements with a local “no 2×2 square” pruning rule to either find a tiling or prove none exists.',
    algorithm: 'Backtracking on the first empty cell in row-major order: try a horizontal domino, then a vertical one, reject any placement that would complete a 2×2 block with an existing domino, and undo on failure. Fix the first domino horizontal at (0,0)–(0,1) without loss of generality.',
    concept: 'Backtracking · Proof by exhaustion with symmetry reduction',
    sourceMethod: 'solveDominoTiling(), backtrackNo2x2(int[][] g, int id, int n)',
    timeComplexity: 'Worst case exponential in the number of cells; with pruning the measured search makes 39 recursive calls on the 8 × 8 default.',
    spaceComplexity: 'O(n²) for the board plus O(number of dominoes) recursion depth (32).',
    inputs: 'Fixed puzzle: 8 × 8 board as in the Java source. No editable inputs.',
    fixedInput: true,
    sourceNotes: [
      'Preserved: board size 8, pre-placed horizontal domino g[0][0] = g[0][1] = 1 (WLOG by transposing the board), id starting at 2, horizontal-before-vertical order, and the Java 2×2 test (cells above share an id for horizontal; cells to the left share an id for vertical).',
      'The original only prints the final NO; the app exposes all 39 recursive calls and every rejected placement.',
    ],
    learn: {
      what: 'Backtracking builds a solution incrementally and abandons a partial placement as soon as it cannot lead to a valid tiling.',
      how: [
        'Scan the board in row-major order for the first empty cell (r, c).',
        'Try placing a horizontal domino on (r, c), (r, c+1). It is illegal if the two cells directly above already share the same domino id — that would close a 2×2 block.',
        'If legal, mark both cells with the current id and recurse. When the recursion returns false, clear the cells and try a vertical domino on (r, c), (r+1, c), rejecting it if the two cells directly to its left share an id.',
        'If neither orientation works, return false. If all cells are filled, a valid tiling exists — return true.',
      ],
      why: 'The 2×2 condition is local: a new domino can only complete a 2×2 square with a parallel domino right above it (horizontal case) or right to its left (vertical case). Checking just those neighbours is enough. The search is exhaustive, so returning false is a proof of impossibility. Transposing the board swaps horizontal/vertical first moves, so fixing the first domino horizontally loses no solutions.',
      mistakes: [
        'Checking every 2×2 square on the whole board after each placement (correct but slower) or forgetting the “parallel dominoes sharing an id” requirement: four cells covered by a long blob are not two dominoes.',
        'Not fixing the first domino by symmetry — the search still works but explores the transpose-mirror branch too, doubling the work.',
        'Forgetting to clear both cells on backtrack; or trying vertical before horizontal without adjusting the symmetric fixed domino.',
      ],
    },
    logic: p12,
  },
  {
    id: 13,
    slug: 'blocked-paths',
    title: 'Blocked Paths',
    category: 'dp',
    difficulty: 'Intermediate',
    tagline: 'Count monotone paths from A to the opposite corner while avoiding blocked intersections.',
    statement:
      'A robot moves from the top-left cell A to the bottom-right cell B of a grid, moving only right or down. Some cells are blocked and may not be entered. How many distinct paths are there? The Java sample uses a 4 × 5 grid with the cell (3, 3) (row 2, col 2 in 0-based indexing) blocked and prints the DP table and 17 paths.',
    objective: 'Fill a DP table with the path-count recurrence, skipping blocked cells, and read off the answer at B.',
    algorithm: 'Dynamic programming: dp[0][0] = 1; for every unblocked cell in row-major order, dp[i][j] = dp[i−1][j] + dp[i][j−1] (out-of-bounds = 0). Blocked cells stay 0.',
    concept: 'Dynamic Programming · Path counting on a grid',
    sourceMethod: 'solveBlockedGridPaths()',
    timeComplexity: 'O(rows × cols) cells, each in O(1).',
    spaceComplexity: 'O(rows × cols) for the table (could be reduced to O(cols), the Java keeps the full table).',
    inputs: 'Editable: grid rows and columns (2–10 each) and the set of blocked cells (click cells in the editor). Default 4 × 5 with (2, 2) blocked (0-based) as in Java.',
    fixedInput: false,
    sourceNotes: [
      'The Java hardcodes 4 rows, 5 columns and blocked[2][2]; the grid size and blocked cells are editable here while the recurrence, row-major order and table printing stay identical.',
      'The message “Total shortest paths” follows the Java wording; every monotone path has the same length (rows + cols − 2 steps), so counting monotone paths equals counting shortest paths.',
    ],
    learn: {
      what: 'Dynamic programming stores the answer for each subproblem so that larger answers can be combined from smaller ones without recomputation.',
      how: [
        'Let dp[i][j] be the number of valid monotone paths from the start (0,0) to cell (i,j).',
        'Base: dp[0][0] = 1 — the empty path. A blocked cell has dp[i][j] = 0 and is skipped.',
        'Recurrence: the last move into (i,j) comes either from above (i−1,j) or from the left (i,j−1), and the two sets of paths are disjoint. So dp[i][j] = up + left, treating out-of-bounds neighbours as 0.',
        'Fill the table row by row: both neighbours are already computed. The answer is the bottom-right cell.',
      ],
      why: 'Overlapping subproblems: the number of ways to reach a cell is reused by its right and lower neighbours. The DP solves each cell once in O(rows × cols), whereas enumerating all paths would be exponential (binomial number).',
      mistakes: [
        'Forgetting the base case (leaving dp[0][0] = 0 makes everything zero).',
        'Adding a value to blocked cells or letting paths pass through them because the blocked check was placed after the recurrence.',
        'Processing the table in the wrong order (the left or upper neighbour must already be final).',
        'Mixing 0-based storage with 1-based printing labels.',
      ],
    },
    logic: p13,
  },
  {
    id: 14,
    slug: 'chessboard-reassembly',
    title: 'Chessboard Reassembly',
    category: 'matrix',
    difficulty: 'Advanced',
    tagline: 'Cut a checkerboard of 2×2 blocks into 25 rectangles at fixed cuts — then rotate pieces to rebuild a real chessboard.',
    statement:
      'An 8 × 8 board has rows and columns cut at positions 1, 3, 5 and 7, producing 25 rectangular pieces from a source pattern board[r][c] = ((r/2) + (c/2)) mod 2. Which pieces must be rotated (and by how much) to assemble the standard chessboard coloured (r + c) mod 2? The Java sample prints 25 pieces, 8 border rotations, 4 interior rotations and YES.',
    objective: 'Simulate the 5 × 5 grid of pieces, apply the rotation rules and verify all 64 cells of the assembled board.',
    algorithm: 'Direct simulation of the cut pattern: for each block (br, bc) rotate pieces with odd (br + bc) — interiors (2×2) by 90°, other odd blocks by 180° — map cells into the assembled board and compare with (r + c) mod 2.',
    concept: 'Invariants · Coordinate transformation under rotation',
    sourceMethod: 'solveChessboardReassembly()',
    timeComplexity: 'O(8²) = O(1) — 25 pieces covering 64 cells.',
    spaceComplexity: 'O(8²) for source and assembled boards.',
    inputs: 'Fixed construction: board size 8, cuts at {0, 1, 3, 5, 7, 8} and the source pattern as in Java. No editable inputs.',
    fixedInput: true,
    sourceNotes: [
      'All constants are preserved: bounds {0, 1, 3, 5, 7, 8}, source[r][c] = ((r/2)+(c/2))%2, rotation condition (br + bc) % 2 == 1, 90° formula board[r0 + (w−1−c)][c0 + r] for 2×2 pieces, 180° formula board[r0 + (h−1−r)][c0 + (w−1−c)] otherwise, and the final check assembled[r][c] == (r + c) % 2.',
      'The original prints only three summary lines; the app adds per-piece frames so the rotation of each rectangle can be inspected.',
    ],
    learn: {
      what: 'A constructive proof as an explicit simulation: how to rotate each of the 25 pieces from a uniformly block-coloured source into the alternating chessboard.',
      how: [
        'The cuts at 1, 3, 5, 7 split each side into 5 parts, giving 5 × 5 = 25 rectangles: four 1×1 corners, twelve 1×2 / 2×1 border pieces and nine 2×2 interior pieces.',
        'The source colours every 2×2 block uniformly because ((r/2) + (c/2)) mod 2 only depends on the block indices (br, bc). The target cell (r, c) must be (r + c) mod 2.',
        'For each piece in block (br, bc): if (br + bc) is even, copy without rotation. If odd: turn a 2×2 interior piece by 90° (new cell at local (r, c) takes source local (w−1−c, r)), and turn any other odd piece by 180° (takes local (h−1−r, w−1−c)).',
        'After placing all 25 pieces, verify assembled[r][c] == (r + c) % 2 for all 64 cells.',
      ],
      why: 'A 2×2 block is one colour in the source but must alternate in the target, so it needs a quarter turn; a 1×2 piece has two colours, which a 180° turn swaps when the block parity requires it. The parity test (br + bc) is odd exactly when the piece’s rows/columns sit on a boundary between source colours. The final cell-by-cell check is the proof of correctness.',
      mistakes: [
        'Rotating every piece — even-parity blocks must remain untouched.',
        'Using the 180° formula for 2×2 pieces (which would keep the block uniform) instead of the 90° mapping.',
        'Mixing up rows and columns in the rotation formula: 90° maps (r, c) → (w−1−c, r), not (c, w−1−r).',
        'Forgetting to check the assembled board against (r + c) mod 2, including the first row and column.',
      ],
    },
    logic: p14,
  },
  {
    id: 15,
    slug: 'tromino-tilings',
    title: 'Tromino Tilings',
    category: 'backtracking',
    difficulty: 'Advanced',
    tagline: 'Can 3n×3n, 5n×5n or 6n×6n boards be tiled by L-shaped trominoes? Search, count, construct.',
    statement:
      'A right tromino is a 2 × 2 square with one unit cell removed. (a) Can every 3n × 3n board be tiled by right trominoes? (b) Can every 5n × 5n board? (c) Can every 6n × 6n board? The Java sample uses backtracking for the 3 × 3 case, a mod-3 area argument for 5 × 5, and an explicit 6 × 6 construction from 2 × 3 blocks.',
    objective: 'Run exact-cover backtracking on 3 × 3, an invariant/area argument for 5n × 5n, and build the 6 × 6 tiling to show 6n × 6n is always tileable.',
    algorithm: 'Backtracking (canTileRightTromino) over the four L-tromino orientations at the first empty cell of a 3 × 3 board; 25 mod 3 area argument; nested loops filling 2 × 3 blocks of the 6 × 6 board with two trominoes each.',
    concept: 'Backtracking · Area invariant · Constructive tiling',
    sourceMethod: 'solveTrominoTiling(), canTileRightTromino(int[][] b, int id)',
    timeComplexity: 'Backtracking on 3 × 3 is constant (small search tree); the 6 × 6 construction is O(n²) cells.',
    spaceComplexity: 'O(1) boards of size 9 and 36 cells plus recursion depth ≤ 3.',
    inputs: 'Fixed puzzle: 3 × 3 and 6 × 6 boards as in Java. No editable inputs.',
    fixedInput: true,
    sourceNotes: [
      'SOURCE LIMITATIONS KEPT: the Java prints “(a) 3n x 3n for all n > 0: NO”, but its own part (c) tiles 6 × 6 = 3(2) × 3(2), contradicting the blanket claim for even n. It also prints “(b) 5n x 5n for all n > 0: NO”, but 25n² is divisible by 3 when n is a multiple of 3, so the mod-3 argument only excludes n not divisible by 3. The Java strings are reproduced verbatim; the Learning panels and source notes flag these issues instead of silently fixing them.',
      'The exact DFS shape list and placement/undo order are ported from canTileRightTromino; the 6 × 6 block pattern (r = 0, 2, 4; c = 0, 3; two ids per block) is copied from the Java loops.',
    ],
    learn: {
      what: 'Three tools for tiling questions: exhaustive backtracking for small boards, an area invariant to rule out sizes, and an explicit construction to prove infinite families tileable.',
      how: [
        '(a) On the 3 × 3 board, find the first empty cell in row-major order and try the four right-tromino orientations anchored there (each covering the cell plus two orthogonally adjacent cells). Place, recurse, undo. No complete packing is found, so canTileRightTromino returns false.',
        '(b) Every right tromino covers 3 cells, so a tileable region must have area divisible by 3. 5 × 5 = 25 ≡ 1 (mod 3), so 5n × 5n is impossible whenever 3 ∤ n. (When 3 | n, the area is divisible by 3 and the mod-3 argument says nothing.)',
        '(c) A 2 × 3 block is tiled by exactly two right trominoes: (r,c),(r,c+1),(r+1,c) and (r+1,c+1),(r+1,c+2),(r,c+2). Placing 3 × 2 such blocks in a 6 × 6 grid gives 8 trominoes; repeating the 6 × 6 block tiles any 6n × 6n board.',
      ],
      why: 'Backtracking decides small finite cases exactly. The area argument is a necessary condition: if area ≢ 0 (mod 3), no tiling exists. The explicit construction is a sufficiency proof for all multiples of 6 — and, read carefully, it also shows the Java’s blanket “NO” for 3n × 3n and 5n × 5n is overstated when n is even or divisible by 3, a limitation preserved in the printed output and documented in the notes.',
      mistakes: [
        'Forgetting the fourth L-orientation (with a negative column offset) or allowing placements outside the board.',
        'Not undoing a placement before trying the next orientation.',
        'Treating “area divisible by 3” as sufficient for tileability — it is only necessary.',
        'Repeating the Java output’s claim that 3n × 3n is impossible for all n, while the same program tiles 6 × 6.',
      ],
    },
    logic: p15,
  },
  {
    id: 16,
    slug: 'making-pancakes',
    title: 'Making Pancakes',
    category: 'greedy',
    difficulty: 'Intermediate',
    tagline: 'A skillet holds two pancakes; each side needs a minute. What is the minimum frying time for n pancakes?',
    statement:
      'You must fry n pancakes; each pancake has two sides and each side takes 1 minute in the skillet. The skillet can hold at most two pancakes (or two sides) at once. What is the minimum time for n = 1, 2, 3, 4, 5, 7 — and in general? The Java sample also prints an explicit 3-pancake schedule.',
    objective: 'Establish a lower bound from capacity, and give schedules matching it (with n = 1 as the exception).',
    algorithm: 'Capacity lower bound (2n side-minutes / 2 slots = n minutes) matched by a round-robin schedule; for n = 1 the two sides cannot fry together so it takes 2 minutes. Formula: n == 1 ? 2 : n; explicit 3-turn schedule for n = 3.',
    concept: 'Lower bound + matching schedule · Greedy scheduling',
    sourceMethod: 'solvePancakeScheduling()',
    timeComplexity: 'O(k) for k test values; O(1) per value.',
    spaceComplexity: 'O(1) for the 3-step schedule.',
    inputs: 'Editable: list of 1–12 pancake counts (each 1–50), default 1, 2, 3, 4, 5, 7 as in Java.',
    fixedInput: false,
    sourceNotes: [
      'The Java array of test values is configurable here. The per-n formula (n == 1 ? 2 : n) is unchanged, and the 3-pancake schedule [P1A,P2A], [P1B,P3A], [P2B,P3B] is the literal schedule from the original.',
      'The Java only prints the formula value for each n plus the 3-pancake schedule; it does not show the schedule for other n. The app keeps that exact behaviour and explains the lower bound in the Learning panel.',
    ],
    learn: {
      what: 'Scheduling with a bottleneck resource: total work divided by capacity gives a lower bound; a clever interleaving schedule can reach it.',
      how: [
        'Total work = 2n side-minutes (two sides per pancake). The skillet fries at most 2 sides per minute, so time ≥ 2n / 2 = n minutes.',
        'n = 1: both sides belong to the same pancake and cannot be in the pan at once, so 2 minutes are needed (formula special case).',
        'n = 2: put both pancakes in, fry one side of each for 1 min, flip both, fry the other sides for 1 min → 2 minutes.',
        'n = 3: minute 1 fry P1A and P2A; minute 2 fry P1B and P3A; minute 3 fry P2B and P3B. Each side is fried exactly once → 3 minutes = lower bound.',
        'The same rotating pattern generalises to any n ≥ 3, so minimum time = n for n ≥ 2 and 2 for n = 1.',
      ],
      why: 'The lower bound applies to every schedule, and the explicit schedule achieves it — so the bound is tight. The n = 3 example is the smallest case where naively frying both sides of two pancakes before starting the third (4 minutes) is suboptimal, which is the puzzle’s point.',
      mistakes: [
        'Using the formula n for n = 1 (would claim 1 minute, impossible for a two-sided pancake).',
        'Frying complete pancakes one pair at a time: gives 2·ceil(n/2), e.g. 4 minutes for n = 3.',
        'Forgetting that the two sides of the same pancake cannot share the pan at the same time.',
        'Assuming the skillet has to be full — for odd n the schedule keeps both slots busy by finishing one side of a pancake later.',
      ],
    },
    logic: p16,
  },
  {
    id: 17,
    slug: 'kings-reach',
    title: 'A King’s Reach',
    category: 'graph',
    difficulty: 'Intermediate',
    tagline: 'Exactly n king moves on an infinite board: 8 directions vs 4 orthogonal directions, verified by BFS.',
    statement:
      'A king starts on square (0, 0) of an infinite chessboard and makes exactly n moves. (a) If all 8 neighbouring directions are allowed, how many distinct squares can it end on? (b) If only the 4 orthogonal moves are allowed? The Java sample checks the formulas against BFS for n = 1..4 and prints a table.',
    objective: 'Verify the closed forms (a) (2n+1)² and (b) (n+1)² (with n = 1 special for (a)) by an explicit BFS expansion for exactly n moves.',
    algorithm: 'Exact-move BFS: start with the set {“0,0”}; repeat n times, expanding every square in the frontier to its 8 (or 4) neighbours and collecting them in a new Set. Compare the final frontier size with the formula.',
    concept: 'Breadth-first search · Lattice geometry (Chebyshev vs Manhattan balls with parity)',
    sourceMethod: 'solveKingsReach(), kingReachBFS(int numberOfMoves, boolean allowDiag)',
    timeComplexity: 'O(n²) per BFS run (frontier grows like n² for 8 directions, n for a layer with 4), with n small (≤ 8).',
    spaceComplexity: 'O(n²) for the reachable sets.',
    inputs: 'Editable: maximum n (1–8), default 4 as in Java. The table is built for n = 1..maxN.',
    fixedInput: false,
    sourceNotes: [
      'The original loops n = 1..4; here the same loop runs 1..maxN. The BFS uses Sets of "r,c" strings exactly like Java (no board bounds, deduplication inside each move).',
      'The displayed frontier/layers for custom n are the real BFS sets; the formula prints are (n == 1 ? 8 : (2n+1)²) and (n+1)² as in Java.',
    ],
    learn: {
      what: 'Counting lattice points reachable in exactly n steps — the 8-direction king reaches a Chebyshev ball; the 4-direction “king” reaches a diamond with a parity constraint.',
      how: [
        'All 8 directions: after n moves, every square with max(|r|, |c|) ≤ n and the right parity is reachable. For n ≥ 2 the centre and edges are reachable too (waste a move going back and forth), giving the full (2n + 1) × (2n + 1) square. For n = 1 the centre is not reachable in exactly one move, so only the 8 neighbours → 8.',
        'Orthogonal moves: a square is reachable in exactly n steps iff |r| + |c| ≤ n and (r + c) ≡ n (mod 2). Counting these points in the diamond gives (n + 1)².',
        'BFS: the frontier after k moves is the set of squares reachable in exactly k moves. Expanding each frontier square to its neighbours (a Set removes duplicates) produces the next frontier.',
        'Run the expansion for n steps and compare the final set size with the formula — the Java table shows formula and BFS counts side by side.',
      ],
      why: 'The BFS is a direct, assumption-free verification of the closed forms. The formulas themselves come from characterising the reachable set geometrically; matching BFS for every tested n gives strong evidence and the induction argument (each move grows the region predictably) makes them exact.',
      mistakes: [
        'Using (2n+1)² for n = 1 with 8 directions — the king cannot stay at the origin in one move, so the formula has the special case n = 1 → 8.',
        'Counting the whole square for orthogonal moves instead of only the parity-correct diamond.',
        'Expanding the union of all visited squares instead of only the current frontier — that would count squares that are reachable in ≤ n moves, not exactly n.',
        'Adding board bounds (the board is infinite; the Java uses no bounds at all).',
      ],
    },
    logic: p17,
  },
  {
    id: 18,
    slug: 'corner-to-corner-knight',
    title: 'A Corner-to-Corner Journey',
    category: 'math',
    difficulty: 'Warm-up',
    tagline: 'Can a knight visit all 64 squares once and end at the diagonally opposite corner? Parity says no.',
    statement:
      'A knight starts in one corner of an 8 × 8 chessboard and must visit every square exactly once. Can it finish at the diagonally opposite corner? The Java sample decides the corner-to-corner case with a colouring argument.',
    objective: 'Use the two-colouring of the chessboard as an invariant to decide whether such a knight’s tour can exist.',
    algorithm: 'Parity invariant: colour square (r, c) by (r + c) mod 2. A knight always changes colour each move. A full tour takes 64 − 1 = 63 moves (odd), so the final colour must be the opposite of the start; the opposite corner has the same colour — impossible.',
    concept: 'Invariants · Parity and colouring arguments',
    sourceMethod: 'solveKnightsJourney()',
    timeComplexity: 'O(1) — a handful of arithmetic operations.',
    spaceComplexity: 'O(1).',
    inputs: 'Fixed puzzle: 8 × 8 board with start (0,0) and end (7,7) as in Java. No editable inputs.',
    fixedInput: true,
    sourceNotes: [
      'Exact Java logic preserved: startColor = (0+0)%2 = 0, endColor = (7+7)%2 = 0, movesNeeded = 8*8 − 1 = 63, requiredColor = (startColor + movesNeeded) % 2 = 1, answer = (endColor == requiredColor ? POSSIBLE : IMPOSSIBLE).',
      'The original only prints the numbers and the verdict; the app adds a checkerboard visual showing the colours and the parity-flip rule.',
    ],
    learn: {
      what: 'A colouring invariant can prove impossibility without searching any tours at all.',
      how: [
        'Colour the board like a chessboard: (r, c) gets colour (r + c) mod 2. Both corners (0,0) and (7,7) have even coordinate sum, so both are colour 0.',
        'A knight move changes one coordinate by 2 and the other by 1, so r + c changes by 3 or 1 — always odd. Every move flips the square’s colour.',
        'After an odd number of moves the knight is on the opposite colour from where it started. A full tour visits 64 squares, so it uses 63 moves — odd — and must end on colour 1.',
        'The diagonally opposite corner is colour 0, so it cannot be the end of a full tour: IMPOSSIBLE. This is exactly the Java comparison endColor == (startColor + movesNeeded) % 2.',
      ],
      why: 'Parity is preserved by the knight’s move in a very simple way, turning a huge search problem into one line of arithmetic. (Open tours between opposite-colour corners do exist; it is only the same-colour corner that is ruled out by this argument.)',
      mistakes: [
        'Counting the starting square as a move (there are 63 moves, not 64).',
        'Assuming a knight changes colour only sometimes, or thinking a 2+1 move preserves parity.',
        'Concluding “no knight’s tour exists at all” — tours exist; only the corner-to-corner (opposite colour) condition is impossible here.',
        'Getting the colour of (7,7) wrong: 7 + 7 = 14 is even.',
      ],
    },
    logic: p18,
  },
  {
    id: 19,
    slug: 'page-numbering',
    title: 'Page Numbering',
    category: 'math',
    difficulty: 'Intermediate',
    tagline: 'A book uses 1578 digits to number its pages. How many pages does it have?',
    statement:
      'Page numbers 1, 2, 3, … are printed consecutively. If numbering the whole book used exactly D digits (default 1578), what is the last page number? The Java sample inverts the piecewise digit-count formula and verifies the result by counting digits again.',
    objective: 'Invert the piecewise digit-count function D(pages) using ranges 1–9, 10–99, 100–999, then verify by direct summation.',
    algorithm: 'Piecewise inversion (Java): D ≤ 9 → pages = D; D ≤ 189 → pages = 9 + (D − 9)/2; D ≤ 2889 → require (D − 189) % 3 == 0, pages = 99 + (D − 189)/3; else throw. Then verify Σ digits(i) for i = 1..pages.',
    concept: 'Piecewise formulas · Inverting a counting function',
    sourceMethod: 'solvePageNumbering()',
    timeComplexity: 'O(pages) for the verification loop; O(1) arithmetic for the inversion.',
    spaceComplexity: 'O(1).',
    inputs: 'Editable: total digits D (1–2889). Default 1578. Values 190–2889 with (D − 189) not divisible by 3 raise the same ArithmeticException-style error as Java; D > 2889 raises the IllegalArgumentException-style error.',
    fixedInput: false,
    sourceNotes: [
      'Source exception preserved: the 10–189 branch uses Java integer division 9 + (D − 9)/2 without a remainder check, so odd (D − 9) (e.g. D = 10) returns one page too few (9 pages → 9 digits) and the verify loop reports the mismatch. This quirk is kept; the checks panel flags it.',
      'Errors: D in 190..2889 with (D − 189) % 3 ≠ 0 throws "Non-exact page digit count." (ArithmeticException in Java); D > 2889 throws "Supported range: 1-2889 digits." (IllegalArgumentException in Java). Both are shown as input errors with the original wording.',
    ],
    learn: {
      what: 'The number of digits needed to number pages 1..p is a piecewise function of p: 9 for p ≤ 9, 9 + 2(p − 9) for 10 ≤ p ≤ 99, 189 + 3(p − 99) for 100 ≤ p ≤ 999.',
      how: [
        'Count digits per block: pages 1–9 use 9 digits; pages 10–99 add 90 × 2 = 180 digits (total 189); pages 100–999 add 900 × 3 = 2700 digits (total 2889).',
        'To invert, find the block containing D. If D ≤ 9: pages = D. If 10 ≤ D ≤ 189: pages = 9 + (D − 9)/2. If 190 ≤ D ≤ 2889: rem = D − 189 must be divisible by 3, pages = 99 + rem/3.',
        'For D = 1578: rem = 1578 − 189 = 1389, divisible by 3 → pages = 99 + 463 = 562.',
        'Verify: summing the digit lengths of 1..562 gives 9 + 180 + 463×3 = 1578, matching the target.',
      ],
      why: 'The inversion works because D(p) is strictly increasing within each block; subtracting the digits used by all earlier blocks localises the page. The verification loop is the guard against exact-division mistakes (and in the original, reveals the missing remainder check for 10–189).',
      mistakes: [
        'Forgetting to subtract the digits of earlier ranges before dividing.',
        'Dividing by the page number instead of the number of digits per page in the current range (2 or 3).',
        'Ignoring the odd-remainder case for the 2-digit range: Java silently truncates, giving a page count whose digit total is one short (exposed by the verify loop).',
        'Using floating-point division and keeping a fraction of a page.',
      ],
    },
    logic: p19,
  },
  {
    id: 20,
    slug: 'maximum-sum-descent',
    title: 'Maximum Sum Descent',
    category: 'dp',
    difficulty: 'Intermediate',
    tagline: 'Descend a number triangle from apex to base, moving down-left or down-right, collecting the largest possible sum.',
    statement:
      'Given a triangle of numbers (the Java sample has rows [2], [4, 5], [7, 4, 3], [6, 9, 6, 1]), find a top-to-bottom path moving to an adjacent cell in the next row that maximises the sum of visited values. Print the DP table, the maximum sum and the path.',
    objective: 'Fill the top-down DP table of best sums per cell, recover the optimal path from stored parent columns, and sum the path values.',
    algorithm: 'Top-down DP: maximumSums[0][0] = valueTriangle[0][0]; for each lower cell, add the larger of its two upper parents (only one parent on the edges; ties prefer the left parent via >=). Pick the largest value in the last row (first maximum) and backtrack through parentColumns.',
    concept: 'Dynamic Programming · Optimal substructure and parent pointers',
    sourceMethod: 'solveMaximumTrianglePath()',
    timeComplexity: 'O(n²) for n rows — every cell is computed once.',
    spaceComplexity: 'O(n²) for the DP and parent tables.',
    inputs: 'Editable: triangle with 2–6 rows (row r must contain r + 1 integers, −9999..9999). Default is the Java number triangle.',
    fixedInput: false,
    sourceNotes: [
      'The original Java triangle is the default. The DP recurrence, the >= tie-break that prefers the above-left parent, the first-maximum choice in the last row, and the parentColumns backtracking are copied from the source.',
      'For the default triangle the DP rows are [2], [6, 7], [13, 11, 10], [19, 22, 17, 11]; the maximum sum is 22 with path [2, 4, 7, 9].',
    ],
    learn: {
      what: 'Dynamic programming on a DAG (the triangle) where the best path to each cell depends only on its two upper neighbours.',
      how: [
        'Define dp[r][c] as the maximum sum of a descent ending at cell (r, c). Base: dp[0][0] = triangle[0][0].',
        'For r > 0: the cell (r, c) can be entered from (r−1, c−1) (up-left) or (r−1, c) (up-right); missing parents count as absent. dp[r][c] = triangle[r][c] + max(dp[r−1][c−1], dp[r−1][c]).',
        'Record parentColumns[r][c] = whichever parent was larger. The Java uses >= so that ties choose the left parent.',
        'The answer is the maximum value in the bottom row (first maximum on ties). Walk upward following parentColumns and collect the cell values; reverse to get the path.',
      ],
      why: 'Optimal substructure: any optimal descent ending at (r, c) must arrive from the better of its two parents, otherwise swapping in the better parent prefix would improve it. So the DP never needs to look at whole paths. Storing parents lets the value-only DP recover an actual path.',
      mistakes: [
        'Using greedy (always step to the larger child) — for [2], [4,5], [7,4,3], [6,9,6,1] greedy from 2 picks 5 then 4 → 11, far below 22.',
        'Forgetting the edge cases c = 0 and c = r where only one parent exists.',
        'Breaking ties arbitrarily when reconstructing, which can give a different path than the Java (>= prefers the above-left parent); keep the tie rule consistent between dp filling and parent storage.',
        'Trying to recover the path from the dp values alone without parent pointers, which is ambiguous when two parents give the same sum.',
      ],
    },
    logic: p20,
  },
  {
    id: 21,
    slug: 'square-dissection',
    title: 'Square Dissection',
    category: 'matrix',
    difficulty: 'Intermediate',
    tagline: 'Can a square be cut into exactly n smaller squares? For every n ≥ 1 except 2, 3 and 5.',
    statement:
      'For which n can a square be dissected by straight cuts into exactly n smaller squares (not necessarily equal)? The Java sample tests n ∈ {2, 3, 4, 5, 6, 7, 9} and prints IMPOSSIBLE for 2, 3 and 5 and constructions for the others.',
    objective: 'Classify n by three cases — impossible base cases, the even grid rule, and the odd split rule — and describe the construction for each possible n.',
    algorithm: 'Case analysis: n ∈ {2,3,5} → IMPOSSIBLE; n even → k = n/2, one square of side (k−1)/k plus 2k−1 squares of side 1/k; n odd (≥ 7) → dissect into n − 3 squares and split one corner square into 4.',
    concept: 'Constructive induction · Case analysis',
    sourceMethod: 'solveSquareDissection()',
    timeComplexity: 'O(k) for k values in the input list.',
    spaceComplexity: 'O(k).',
    inputs: 'Editable: list of 1–20 whole numbers n (1–30), default 2, 3, 4, 5, 6, 7, 9 as in Java.',
    fixedInput: false,
    sourceNotes: [
      'The Java list {2,3,4,5,6,7,9} is editable; the three branches and their printed strings are unchanged.',
      'Translation note for n = 1: the Java odd branch computes n − 3 = −2 and would print “dissect into -2”. Since 1 square needs no dissection, the app special-cases n = 1 as “POSSIBLE (1 square — no dissection needed)” and documents the deviation.',
    ],
    learn: {
      what: 'A constructive induction: small n are handled explicitly, and every larger n is reduced to a smaller case by a local modification that changes the square count in a controlled way.',
      how: [
        'Impossible cases: n = 2, 3 and 5. (Two squares cannot make a square; a short case check rules out three and five.) n = 1 is trivial and n = 4 comes from cutting into a 2 × 2 grid.',
        'Even n = 2k: place a square of side (k−1)/k in one corner. The L-shaped remainder is a strip of width 1/k along one side (k squares) and a strip along the other side ((k−1) squares). Total 1 + (k−1) + k = 2k = n squares. Check areas: (k−1)² + (k−1) + k = k².',
        'Odd n ≥ 7: n − 3 is even and ≥ 4, so use the even construction for n − 3 and choose one whose corner is a single square. Split that corner square into four equal squares with one horizontal and one vertical cut: the count changes by −1 + 4 = +3, giving (n − 3) + 3 = n.',
        'The Java loop prints the construction text for each n using exactly these two rules.',
      ],
      why: 'Each rule is an explicit construction (proving “possible”), and n = 2, 3, 5 are the three exceptional small cases. The odd rule bootstraps from the even rule, so together they cover every n ≥ 4 except n = 5 (which is impossible).',
      mistakes: [
        'Claiming 3 works by cutting into 4 equal squares — that gives 4, not 3.',
        'Miscounting the even construction: it is 1 big square plus (2k − 1) small ones, not k² squares.',
        'Using the odd rule for n = 5 (n − 3 = 2 is impossible).',
        'Thinking n = 1 needs the odd construction (n − 3 is negative).',
      ],
    },
    logic: p21,
  },
  {
    id: 22,
    slug: 'team-ordering',
    title: 'Team Ordering',
    category: 'graph',
    difficulty: 'Intermediate',
    tagline: 'A round-robin tournament with no ties always has a ranking where each team beats the next — build it by insertion.',
    statement:
      'Five teams play a round-robin tournament with a winner in every match (no ties). A beat matrix records who defeated whom. Find an ordering of the teams T(a1), T(a2), …, T(an) such that each team beats the next one. The Java sample inserts teams one by one and prints T5 > T3 > T1 > T4 > T2.',
    objective: 'Prove every tournament has a Hamiltonian path and construct one with an incremental insertion algorithm.',
    algorithm: 'Decrease-by-one insertion: start with [T1]. For each new team t, scan the current order for the first team it beats; insert t just before it (or at the end if it beats nobody). Print the chain using beat[prev][next] to choose " > " or " X ".',
    concept: 'Tournaments · Hamiltonian path · Incremental insertion',
    sourceMethod: 'solveTeamOrdering()',
    timeComplexity: 'O(n²) comparisons — for each of n − 1 insertions scan up to n − 1 current teams.',
    spaceComplexity: 'O(n²) for the beat matrix and O(n) for the ordering.',
    inputs: 'Editable: the 5 × 5 beat matrix. The matrix must be a tournament: one winner per pair, no self-beats. Default is the Java matrix.',
    fixedInput: false,
    sourceNotes: [
      'The Java beat matrix is the default. parse() enforces “no ties” (for every pair exactly one of beat[i][j], beat[j][i] is true and the diagonal is false) and prints a clear input error; the original simply assumed this with the comment “Always possible when no ties exist.”',
      'The chain printer is the exact Java loop: append " > " when beat[prev][next] is true, otherwise " X ". For every valid tournament input the result is all " > ".',
    ],
    learn: {
      what: 'A tournament is a complete directed graph: between every pair of vertices exactly one directed edge. A Hamiltonian path is an ordering v1, v2, …, vn with an edge vi → v(i+1) for every i.',
      how: [
        'Base: one team trivially forms a valid ordering.',
        'Inductive step: assume T1..T(t−1) are ordered so each beats the next. Insert team t.',
        'Scan the order from the front for the first position i where t beats the team currently at i. If found, insert t just before it. If t beats none of them, append t at the end.',
        'Why the new neighbours work: if i > 0, the team before position i was not beaten by t (it was skipped), so — because ties are impossible — it beats t. And t beats the team now after it. If t is appended, the previous last team beats t.',
      ],
      why: 'The invariant “every adjacent pair is a win” is preserved by each insertion, so at the end the whole ordering is a Hamiltonian path. The proof relies crucially on “no ties”: if the match between t and a skipped team could be drawn, the left neighbour would not necessarily beat t.',
      mistakes: [
        'Inserting t after the first team it loses to instead of before the first team it beats.',
        'Scanning for “the strongest team” or sorting by win counts — that does not produce a valid chain and sorting does not respect the proof.',
        'Ignoring the tie/no-result condition; the Java comment explicitly says “Always possible when no ties exist”.',
        'Printing the chain without checking beat[prev][next] (the Java prints " X " if a link is not a win).',
      ],
    },
    logic: p22,
  },
  {
    id: 23,
    slug: 'polish-flag',
    title: 'Polish National Flag Problem',
    category: 'searching',
    difficulty: 'Intermediate',
    tagline: 'Rearrange W and R flags into white-then-red order with two pointers walking inward from both ends.',
    statement:
      'Given a sequence of white (W) and red (R) flags, rearrange it so that all W flags come before all R flags. The Java sample uses [W, R, W, W, R, R, W, R], walks a left pointer over R’s and a right pointer over W’s, swaps the misplaced pair, and reports the sorted sequence and the number of swaps (3).',
    objective: 'Partition a two-valued array in one inward pass using two pointers, and count the swaps this algorithm performs.',
    algorithm: 'Two-pointer partition: while left < right, advance left over R’s and decrease right over W’s; if left < right, swap the two and move both pointers inward. Count swaps.',
    concept: 'Two pointers · In-place partitioning',
    sourceMethod: 'solveFlagPartition()',
    timeComplexity: 'O(n) — each pointer moves monotonically toward the other.',
    spaceComplexity: 'O(1) extra (the array is modified in place).',
    inputs: 'Editable: a string of W/R flags (1–60 characters), default WRWWRRWR as in Java.',
    fixedInput: false,
    sourceNotes: [
      'SOURCE LIMITATION KEPT: the Java loop swaps whenever flag[left] ≠ R and flag[right] ≠ W — including when flag[left] is an already correctly placed W. For the default input this performs 3 swaps, whereas the true minimum is 1 (swap index 1 (R) with index 6 (W)). The output value “Swaps: 3” is the count this algorithm performs, not a minimum. The app reports both numbers in the checks panel and never silently changes the Java loop.',
      'The reflection: this variant of the two-pointer partition is still correct (it always partitions the array in O(n) time), it is just not swap-optimal because each swap moves one misplaced flag while the loop keeps swapping even for a correctly placed left W. The loop and pointer updates are identical to the Java code.',
    ],
    learn: {
      what: 'Two pointers move toward each other from opposite ends, each skipping flags that are already in their final region, and swapping when both stop on a misplaced flag.',
      how: [
        'Invariant: positions < left contain only W; positions > right contain only R. Initially left = 0, right = n − 1.',
        'While flag[left] is R, it is on the wrong side of the boundary — skip it (left++). While flag[right] is W, skip it (right--).',
        'If left < right, flag[left] is a non-R (W) and flag[right] is a non-W (R); swapping them fixes both regions. Then left++ and right--.',
        'Stop when left ≥ right: every position is then either in the left W region or the right R region.',
      ],
      why: 'Each pointer visits each index at most once, so the partition is O(n) time and O(1) space. Beware: because a basic left-to-right scan can break an invariant by swapping an early R with a later R, the two-sided scan is needed; however, the Java version swaps as soon as both pointers stop, which can swap a correctly placed W and inflate the swap count.',
      mistakes: [
        'Assuming the Java “Swaps” number is the minimum — for [W, R, W, W, R, R, W, R] it prints 3, while swapping the single misplaced R (index 1) with the single misplaced W (index 6) gives the sorted array in 1 swap.',
        'Forgetting to move both pointers after a swap, causing an endless loop.',
        'Letting the left scan pass the right pointer or reading outside the array once left == right.',
        'Trying a single left-to-right scan and stopping before all misplaced flags are exchanged.',
      ],
    },
    logic: p23,
  },
  {
    id: 24,
    slug: 'chessboard-colorings',
    title: 'Chessboard Colorings',
    category: 'matrix',
    difficulty: 'Intermediate',
    tagline: 'Minimum colours to colour an n×n board so same-coloured pieces never attack — for knight, bishop, king and rook.',
    statement:
      'Colour every square of an n × n board (the Java sample n = 5) so that no two pieces of the same colour attack each other. For each of knight, bishop, king and rook, give the minimum number of colours and an explicit colouring: (a) knight, (b) bishop, (c) king, (d) rook (printed as a Latin square).',
    objective: 'Match clique lower bounds with explicit colourings for each piece type and print/verify the resulting colouring and colour counts.',
    algorithm: 'Per piece: knight (n == 2 ? 1 : 2) by parity; bishop n by column colouring; king 4 by 2×2 blocks; rook n with the cyclic Latin square ((c − r + n) % n) + 1. The app constructs and verifies the four colourings.',
    concept: 'Graph colouring · Clique lower bounds · Constructions',
    sourceMethod: 'solveChessboardColoring()',
    timeComplexity: 'O(n²) to build and verify all four colourings; O(n²) to print the Latin square.',
    spaceComplexity: 'O(n²) for the four colour grids.',
    inputs: 'Editable: board size n (2–10), default 5 as in Java.',
    fixedInput: false,
    sourceNotes: [
      'The Java hardcodes n = 5 for the title and formulas; here n is an input and the same formulas ((n == 2 ? 1 : 2), n, 4, n, Latin square ((c − r + n) % n) + 1 formatted "%3d") are used. For n = 5 every character of the Java output is reproduced.',
      'The Java prints only the counts and the Latin square; the app additionally draws all four colour grids so the colourings can be inspected and verified.',
    ],
    learn: {
      what: 'Graph colouring: squares are vertices, two vertices are adjacent if a piece on one attacks the other, colours are independent sets. The chromatic number is squeezed between the largest clique and an explicit colouring.',
      how: [
        '(a) Knight — every knight move changes (r + c) mod 2, so parity is a proper 2-colouring for n ≥ 3; at least one knight edge exists so 2 are needed. For n = 2 there are no knight moves at all → 1 colour.',
        '(b) Bishop — colour by column index. A bishop’s diagonal never repeats a column, so same-coloured squares never attack. One main diagonal has n mutually attacking squares → at least n colours.',
        '(c) King — colour by (r mod 2)·2 + (c mod 2). Each 2 × 2 block of the board gets all four colours, and any 2 × 2 block is a 4-clique → exactly 4.',
        '(d) Rook — colour cell (r, c) by ((c − r + n) mod n) + 1. Each row and column contains 1..n exactly once (Latin square), so rooks on a row/column never share a colour; a whole row is an n-clique → exactly n.',
      ],
      why: 'For each piece we have a matching lower bound (a clique of size equal to the colouring) and an explicit colouring that meets it, so the minimum is proved, not guessed.',
      mistakes: [
        'For (a) using 1 colour for every n (knights do attack for n ≥ 3), or 2 colours for n = 2 (no knight edges on a 2 × 2 board).',
        'For (b) trying to colour by diagonal — there are many diagonals and they intersect at squares; the column colouring is the clean construction.',
        'For (c) thinking a king needs 3 or 5 colours because of its 8-neighbourhood; the 2×2 block clique gives 4 and the periodic block colouring achieves it.',
        'For (d) using row-only colours (n colours but same-coloured rooks in a column would attack) or off-by-one in the Latin square formula.',
      ],
    },
    logic: p24,
  },
  {
    id: 25,
    slug: 'best-time-to-be-alive',
    title: 'The Best Time to Be Alive',
    category: 'math',
    difficulty: 'Intermediate',
    tagline: 'Sweep birth and death events of six scientists to find the year window with the most people alive at once.',
    statement:
      'Given the birth and death years of several scientists (the Java sample: Galileo 1564–1642, Newton 1643–1727, Leibniz 1646–1716, Euler 1707–1783, Gauss 1777–1855, Faraday 1791–1867), find the maximum number of people alive at the same time and the window during which that maximum holds.',
    objective: 'Convert lifespans into +1/−1 events, sort them with deaths before births in the same year, and sweep to track the running count and the peak window.',
    algorithm: 'Interval sweep line: create (birth, +1) and (death, −1) events; sort by year then type ascending (death 0 before birth 1); running count += ±1; whenever count > max, update max, peakStart = year, peakEnd = next event’s year.',
    concept: 'Sweep-line algorithm · Sorting events',
    sourceMethod: 'solveOverlappingLifetimes()',
    timeComplexity: 'O(n log n) for sorting 2n events + O(n) sweep.',
    spaceComplexity: 'O(n) for the events.',
    inputs: 'Editable: 1–12 scientists with name, birth year and death year (−5000..3000, birth < death). Default is the six scientists from Java.',
    fixedInput: false,
    sourceNotes: [
      'The Java lifespans are the default; the sweep, comparator (year, then type ascending so deaths precede births) and strict “>” update are copied exactly.',
      'Peak window: peakEnd is the year of the NEXT event after the event that set the maximum (or the same year if the peak was set by the last event). This is the Java rule; the app also runs an independent midpoint check on the visible list of scientists to confirm the result.',
    ],
    learn: {
      what: 'A sweep line turns overlapping intervals into sorted point events and maintains an aggregate (the number of intervals covering the current position) as the line moves.',
      how: [
        'For each person create a birth event (+1) and a death event (−1). Sort all events by year; when years tie, put deaths (0) before births (1).',
        'Start current = 0, max = 0. Walk the events in order: current += +1 for a birth, −1 for a death.',
        'When current > max: record max = current, peakStart = this event’s year, peakEnd = the next event’s year (if any, else peakStart).',
        'For the sample: after Euler’s birth in 1707 the count reaches 3 (Leibniz, Newton, Euler); the next event is Leibniz’s death in 1716, so the peak window is (1707, 1716) with max 3.',
      ],
      why: 'Between consecutive event years nobody is born or dies, so the count is constant. Checking the count right after each event is therefore sufficient to find the global maximum; sorting deaths first prevents two people who share a year (one dying, one born) from being counted as alive together.',
      mistakes: [
        'Sorting births before deaths for the same year — then a person born in the year another dies is counted as overlapping, which Java’s comparator avoids.',
        'Using current >= max to update the window: the Java updates only on a strict new maximum, so the recorded window is the FIRST time the maximum is reached, held until the next event.',
        'Setting peakEnd to the peak event’s own year instead of the next event’s year.',
        'Treating the lifespan as closed [birth, death] so that people who die and are born in the same year overlap.',
      ],
    },
    logic: p25,
  },
  {
    id: 26,
    slug: 'find-the-rank',
    title: 'Find the Rank',
    category: 'math',
    difficulty: 'Intermediate',
    tagline: 'Where does TURING sit among all 720 permutations of its letters in dictionary order?',
    statement:
      'All permutations of the distinct letters of a word (the Java sample: TURING) are listed in lexicographic (dictionary) order. What is the 1-based rank of the given word? The Java sample also notes 6! = 720 words in total and that 5! + 2! = 122 words come after TURING, giving the check 720 − 122 = 598.',
    objective: 'Compute the rank with the factorial (Lehmer-code) decomposition, then verify it against an independent count of lexicographically earlier permutations.',
    algorithm: 'Factorial ranking: sort the letters into a pool; rank = 1; for each position i, idx = pool.indexOf(word[i]); rank += idx × (pool.size() − 1)!; remove the letter. Independent check: rank = 1 + number of lexicographically smaller permutations = total − words after.',
    concept: 'Factorial number system · Lehmer code · Permutation ranking',
    sourceMethod: 'solveWordPermutationRank(), factorial(int)',
    timeComplexity: 'O(k²) tiny operations for the rank (k ≤ 8 letters); O(k²) arithmetic for the independent count; at most 8! = 40,320 permutations.',
    spaceComplexity: 'O(k) for the pool.',
    inputs: 'Editable: a word of 2–8 distinct letters A–Z, default TURING as in Java.',
    fixedInput: false,
    sourceNotes: [
      'The Java hardcodes “TURING”, “6!”, and the literal check “5! + 2!”. The ranking loop and factorial() are ported exactly. For the default word the Java output is reproduced character for character.',
      'For other words the first line is generalised to “k! = total | Words after WORD = following” and the check line stays “(check: total − following)”. The words-after count is computed independently (permutations lexicographically greater than the target) rather than by a hand-written sum.',
      'parse() rejects repeated letters: the Java algorithm removes pool.indexOf(ch), which assumes every letter occurs once.',
    ],
    learn: {
      what: 'Lexicographic ranking of permutations: count how many permutations come before the word, block by block, using factorials.',
      how: [
        'Sort the letters: for TURING the pool is [G, I, N, R, T, U]. Total permutations = 6! = 720.',
        'At position 1, the target letter is T. In the pool, 4 letters are smaller (G, I, N, R); each would begin a block of 5! = 120 permutations before TURING → 4 × 120 = 480.',
        'Remove T. Position 2 is U: 4 smaller remaining letters × 4! = 4 × 24 = 96. Remove U.',
        'Continue: R → 3 × 3! = 18; I → 1 × 2! = 2; N → 1 × 1! = 1; G → 0 × 0! = 0. Sum of blocks = 480 + 96 + 18 + 2 + 1 = 597.',
        'rank = 1 + 597 = 598. Check: the words after TURING number 122 (5! block starting with U = 120, plus 2! = 2 for the TURIN… tail), and 720 − 122 = 598.',
      ],
      why: 'The permutations before the target split disjointly by the first position where they differ; fixing a smaller available letter leaves (remaining − 1)! completions. This is the factorial number system (Lehmer code), and it generalises from 6 letters to any k.',
      mistakes: [
        'Forgetting the +1 (rank is 1-based, not “number of words before”).',
        'Using the original pool size for every factorial instead of the decreasing remaining size.',
        'Not removing the chosen letter from the pool, so later idx values are wrong.',
        'Using the Java literal “5! + 2!” for a different word — that decomposition is specific to TURING.',
      ],
    },
    logic: p26,
  },
  {
    id: 27,
    slug: 'icosian-game',
    title: 'The Icosian Game',
    category: 'graph',
    difficulty: 'Advanced',
    tagline: 'A Hamiltonian circuit around the dodecahedron: visit all 20 vertices once and return home.',
    statement:
      'The Icosian game (Hamilton, 1857) asks for a closed tour of the 20 vertices of the dodecahedral graph that visits each vertex exactly once. The Java program runs a depth-first backtracking search from vertex 0 and prints whether a circuit exists and a sample circuit.',
    objective: 'Find the first Hamiltonian circuit with recursive DFS and backtracking, and print the ordered vertex list with the start vertex appended.',
    algorithm: 'Backtracking DFS: solutionPath[0] = 0, alreadyVisited[0] = true; at level ℓ try each unvisited neighbour of solutionPath[ℓ−1] in adjacency order, marking it visited and recursing. At level 20, succeed iff solutionPath[19] is adjacent to vertex 0.',
    concept: 'Backtracking · Hamiltonian circuits · DFS pruning',
    sourceMethod: 'solveHamiltonianCircuit(), findHamiltonCycle(int[][] g, int[] path, boolean[] visited, int level)',
    timeComplexity: 'Worst case exponential (search over permutations); the measured search takes 31 recursive calls for this graph and neighbour order.',
    spaceComplexity: 'O(V + recursion depth) = O(20) plus the adjacency lists (30 edges).',
    inputs: 'Fixed graph: the 20-vertex, 30-edge dodecahedron with the Java adjacency order. No editable inputs.',
    fixedInput: true,
    sourceNotes: [
      'SOURCE LIMITATION KEPT: the Java prints “YES (30 solutions)” using a hardcoded string when the first circuit is found. The helper stops at the first circuit and never counts all circuits, so “30” is a label, not a computed result. The app reproduces the Java string verbatim and states this clearly in the checks and notes.',
      'Preserved: exact adjacency lists (vertex 0 neighbours [1,4,5], etc.), neighbour iteration order, start vertex 0, and the level-20 closing-edge test. The measured recursive call count is 31, matching instrumented Java.',
    ],
    learn: {
      what: 'A Hamiltonian circuit is a cycle through all vertices exactly once. Backtracking explores partial paths as a DFS tree, pruning any extension that revisits a vertex or cannot close at the end.',
      how: [
        'Fix vertex 0 as the start. solutionPath[0] = 0 and mark 0 visited.',
        'At level ℓ, let prev = solutionPath[ℓ−1]. Iterate through prev’s neighbours in the stored order; skip any already visited.',
        'For an unvisited neighbour nxt: mark it visited, put it at solutionPath[ℓ], and recurse to level ℓ + 1. If the recursion succeeds, return true immediately.',
        'If it fails, unmark nxt (backtrack) and try the next neighbour. At level 20 all vertices are placed: check whether the last vertex is adjacent to 0; if yes the path closes into a circuit.',
      ],
      why: 'The invariant is that solutionPath[0..ℓ−1] is a simple path of length ℓ. The closing check at level 20 is the only extra condition for a circuit; if it fails, backtracking is complete and correct. The dodecahedron is 3-regular, so at each level after the first there are at most 2 unvisited candidates — small branching factor makes the DFS finish in 31 calls.',
      mistakes: [
        'Forgetting to check the closing edge (last vertex → start).',
        'Not undoing the visited mark when backtracking, which blocks other branches.',
        'Stopping only when level == 20 without returning true through the recursion — the caller must propagate success.',
        'Believing the printed “30 solutions” is computed: the Java stops at the first circuit; counting all Hamiltonian circuits of the dodecahedron is a separate (much larger) enumeration.',
      ],
    },
    logic: p27,
  },
  {
    id: 28,
    slug: 'figure-tracing',
    title: 'Figure Tracing',
    category: 'graph',
    difficulty: 'Advanced',
    tagline: 'Euler circuits and paths by Hierholzer’s stack algorithm on three figures — including one that is impossible.',
    statement:
      'Three figures are given as undirected edge lists: (a) 15 vertices, 20 edges; (b) 12 vertices, 21 edges; (c) K4 on 4 vertices. For each, decide whether the figure can be drawn in one stroke (Euler circuit or path) and if so print the trail as a vertex list. The Java sample prints an Euler circuit for (a), an Euler path with odds [3, 10] for (b), and IMPOSSIBLE (odd vertices: [1, 2, 3, 4]) for (c).',
    objective: 'Apply the odd-degree condition to reject impossible figures, and run the iterative stack version of Hierholzer’s algorithm to produce the trail for the others.',
    algorithm: 'Degree parity test (0 odd vertices → circuit, 2 → path, otherwise impossible) followed by Hierholzer’s algorithm: adjacency lists as stacks, repeatedly take the last unused edge at the top vertex and push its other end; when the top has no unused edges, pop it to the trail; reverse the trail at the end.',
    concept: 'Euler trails · Hierholzer’s algorithm · Degree parity',
    sourceMethod: 'solveEulerTrail(), analyzeEulerGraph(String label, int maxV, int[][] edges)',
    timeComplexity: 'O(V + E) per figure with adjacency lists (each edge pushed/popped a constant number of times).',
    spaceComplexity: 'O(V + E) for adjacency lists, stack, trail and visited edges.',
    inputs: 'Fixed graphs: edge lists for (a), (b) and K4(c) as in Java; choose which figure to inspect in the visual. No editable inputs.',
    fixedInput: true,
    sourceNotes: [
      'The Java adjacency lists are read from the END (remove(size − 1)), so the last edge listed at a vertex is explored first. The app uses identical stack-based adjacency and produces the same trails, including the same starting vertex (1 for circuits, first odd vertex for paths).',
      'The original prints each figure immediately; the app shows a single Java-output block with the same three line groups in the same order.',
    ],
    learn: {
      what: 'An Euler circuit uses every edge exactly once and returns to the start; an Euler path uses every edge exactly once without needing to return. Hierholzer’s algorithm constructs one in linear time.',
      how: [
        'Compute every vertex’s degree. Odd-degree vertices: 0 → Euler circuit; 2 → Euler path starting at an odd vertex; any other count → impossible (print the odd vertices).',
        'Push the start vertex onto a stack. Repeatedly look at the top vertex u and discard adjacency entries whose edge is already used.',
        'If u still has an unused edge, take it from the end of its adjacency list, mark it used and push the other endpoint.',
        'If u has no unused edges left, pop u and append it to the trail. When the stack is empty, reverse the trail to get the walk order.',
      ],
      why: 'Pop order is reverse finishing order, and reversing it yields the Euler trail. Each edge is used once because it is marked when traversed; the stack backtracks along vertices whose remaining edges are exhausted. The degree condition is necessary and (for connected graphs with edges) sufficient.',
      mistakes: [
        'Using Fleury’s algorithm (avoiding bridges) instead of Hierholzer — both are correct, but the Java uses Hierholzer and the trail order depends on it.',
        'Taking edges from the front of the adjacency list instead of the end: the Java removes from the list end, which changes which valid circuit is printed.',
        'Forgetting to discard already-used adjacency entries at the top vertex (leads to infinite loops or duplicate edges).',
        'Starting an Euler circuit at an arbitrary vertex for paths, or failing to print the reversed trail.',
      ],
    },
    logic: p28,
  },
  {
    id: 29,
    slug: 'magic-square-revisited',
    title: 'Magic Square Revisited',
    category: 'backtracking',
    difficulty: 'Expert',
    tagline: 'Backtrack over every permutation of 1..9 with the centre fixed to 5 to enumerate all eight 3×3 magic squares.',
    statement:
      'A normal 3 × 3 magic square uses the numbers 1..9 once each so that every row, column and both diagonals sum to 15. Generate all of them. The Java program fills the 9 cells by backtracking, forces the centre cell to be 5, and collects every solution; it prints the count (8) and the eight squares.',
    objective: 'Exhaustively enumerate all 3 × 3 magic squares with recursive backtracking and centre pruning, and report the real search size.',
    algorithm: 'Recursive backtracking over cells 0..8 in row-major order: at cell idx try unused values v = 1..9, skipping v ≠ 5 when idx == 4; at idx == 9 test the 8 line sums with isMagic3 and record complete squares.',
    concept: 'Backtracking · Exhaustive enumeration · Constraint propagation',
    sourceMethod: 'solveThreeByThreeMagicSquare(), generateMagic3(int[] g, boolean[] visited, int idx, List<int[]> out), isMagic3(int[] g)',
    timeComplexity: 'Worst case O(9! × 8) if unpruned; with the centre fixed to 5 the measured search makes 112,810 recursive calls and tests 40,320 leaves.',
    spaceComplexity: 'O(9) recursion depth / grid plus the 8 stored solutions.',
    inputs: 'Fixed puzzle: order-3 magic squares with the centre forced to 5. No editable inputs.',
    fixedInput: true,
    sourceNotes: [
      'The generator is ported literally: the loop v = 1..9, the skip `alreadyVisited[v] || (idx == 4 && v != 5)`, the leaf test g[4] == 5 && isMagic3(g), and g.clone() to store each solution. Measured recursive calls: 112,810 (including leaves), solutions: 8.',
      'Very long trace: the UI’s trace collector samples the 112,810 calls down to a few hundred frames while keeping every solution frame and the final frame; the call counter and metrics are exact. Total steps shown in the player are action indices from the real run.',
    ],
    learn: {
      what: 'Backtracking with constraint propagation: assign cells one at a time, skip values that violate constraints (each number used once; centre must be 5), and check the full set of constraints only when all cells are assigned.',
      how: [
        'Fill cells in row-major order (idx 0..8). At idx = 9 all nine values are placed: test g[4] == 5 and the eight sums (3 rows, 3 columns, 2 diagonals) — record the square only if all equal 15.',
        'At idx = 4 (the centre), the loop skips every v ≠ 5. This follows from the magic sum: the four lines through the centre total 4 × 15 = 60; they cover the centre four times and each of the 8 outer cells once (outer sum = 45 − centre). So 4·centre + (45 − centre) = 60, giving 3·centre = 15, i.e. centre = 5.',
        'For every other cell, try each unused value v in ascending order: mark used, write g[idx] = v, recurse to idx + 1, then unmark and continue with the next value.',
      ],
      why: 'The search tree enumerates each permutation with centre 5 exactly once, so the solution list is complete and duplicate-free. Fixing the centre early reduces the leaf count from 9! = 362,880 to 8! = 40,320 with no loss of solutions. The 8 results are the 4 rotations × 2 reflections (dihedral symmetries) of the Lo Shu square.',
      mistakes: [
        'Removing the centre constraint and still expecting only 8 solutions — you would find the same 8 but after 9× more work, or risk duplicates if the final check only tests rows.',
        'Checking isMagic3 only at the leaves: valid but misses the huge pruning that early row/column checks could give (the Java deliberately checks only at idx 9 — the call count 112,810 reflects that).',
        'Forgetting to unmark a value after the recursive call returns (breaks the “each number once” rule for sibling branches).',
        'Copying the array by reference instead of cloning it when storing a solution — all stored solutions would be overwritten.',
      ],
    },
    logic: p29,
  },
  {
    id: 30,
    slug: 'cutting-a-stick',
    title: 'Cutting a Stick',
    category: 'greedy',
    difficulty: 'Warm-up',
    tagline: 'Cut a 100-unit stick into unit pieces; every cut can be applied to all current pieces at once. How many rounds?',
    statement:
      'A stick of integer length n is cut into unit pieces. In one “cut” you may cut every current piece once (parallel cutting), each piece of length L becoming pieces of length ⌈L/2⌉ and ⌊L/2⌋. What is the minimum number of cuts to obtain n unit pieces? The Java sample simulates n = 100 (7 cuts) and compares with ⌈log₂ n⌉.',
    objective: 'Simulate the sequence of longest pieces under repeated halving, count rounds until the longest piece is 1, and verify the count equals ⌈log₂ n⌉.',
    algorithm: 'Decrease-by-half simulation: longest = n; while longest > 1: p1 = (longest + 1) / 2, p2 = longest / 2, cuts++, longest = p1. Formula: ceil(log n / log 2).',
    concept: 'Decrease by a constant factor · Lower bound via powers of two',
    sourceMethod: 'solveStickCutting()',
    timeComplexity: 'O(log n) — one iteration per cut.',
    spaceComplexity: 'O(log n) for the cut history shown in the UI (the Java uses O(1)).',
    inputs: 'Editable: stick length n (1–1,000,000,000), default 100 as in Java.',
    fixedInput: false,
    sourceNotes: [
      'The Java loop, integer divisions (longest + 1) / 2 and longest / 2, and the formula Math.ceil(Math.log(n) / Math.log(2)) are copied exactly. The original hardcodes n = 100.',
      'n = 1 is allowed: the loop performs zero cuts and the formula gives ceil(log 1) = 0. (Java’s integer casts and Math.log behave the same for all supported values.)',
    ],
    learn: {
      what: 'A problem that halves in size each round: the number of rounds is logarithmic, and a power-of-two counting argument proves the lower bound.',
      how: [
        'Each cut can be applied simultaneously to every piece, so in one round every piece of length L splits into ⌈L/2⌉ and ⌊L/2⌋.',
        'After k rounds there are at most 2^k pieces, so obtaining n unit pieces needs 2^k ≥ n, i.e. k ≥ ⌈log₂ n⌉.',
        'The halving strategy achieves it: the longest piece after each round is ⌈L/2⌉, so the total number of rounds equals the number of times you can halve n (rounding up) before reaching 1. The while loop follows exactly this longest piece: 100 → 50 → 25 → 13 → 7 → 4 → 2 → 1, which is 7 steps.',
        'Compute ⌈log₂ n⌉ directly with the formula and compare it with the simulation.',
      ],
      why: 'The number of pieces doubles per round at best (exponential growth), so the minimum number of rounds is logarithmic. Simulating only the longest piece is valid because every other piece is no longer than it; when the longest reaches 1, all pieces are unit length.',
      mistakes: [
        'Using ⌊log₂ n⌋ instead of ⌈log₂ n⌉: powers of two need exactly log₂ n rounds (e.g. n = 64 → 6), non-powers round up (n = 65 → 7).',
        'Trying to compute the answer as n − 1 (that is for one cut at a time) or 100 → 8 by mistakenly rounding up after reaching 2.',
        'Using integer division L/2 for both halves, which loses a unit on odd lengths and makes the longest-piece simulation terminate one round early.',
        'Forgetting that a cut applies to all pieces at once — sequential cutting is a different problem.',
      ],
    },
    logic: p30,
  },
  ...BOOK_META,
];

// Visualizers are attached in ./visualizers/index (kept separate so the catalog stays data-only).
import { VISUALIZERS } from '../components/viz/registry';
import { BOOK_META } from './bookCatalog';

export const PUZZLES: PuzzleMeta[] = META.map((m) => ({
  ...m,
  visualizer: VISUALIZERS[m.id],
}));

export const PUZZLE_BY_ID: Record<number, PuzzleMeta> = Object.fromEntries(PUZZLES.map((p) => [p.id, p]));

export function puzzlesByCategory(cat: CategoryId): PuzzleMeta[] {
  return PUZZLES.filter((p) => p.category === cat);
}

export function categoryCounts(): Record<CategoryId | 'all', number> {
  return countCategories(PUZZLES);
}
