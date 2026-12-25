import { describe, expect, it } from 'vitest';
import { PUZZLES, PUZZLE_BY_ID } from './catalog';
import { InputError, type PuzzleLogic, type SolveOutput } from './types';
import { JAVA_SOURCE, JAVA_BOOK_CLASS_NAME } from './javaSource';
import { JAVA_BOOK_SOURCE } from './javaSourceBook';

/**
 * Tests for the 41 Algorithmic Puzzles (book #50–#90).
 * These run every default and every preset through parse -> solve and assert
 * the engine contract (trace monotonicity, final frame, real checks, non-empty
 * Java output, explanations) plus book-specific mathematical spot checks.
 */

const BOOK = PUZZLES.filter((p) => p.id >= 50);
const BOOK_IDS = Array.from({ length: 41 }, (_, i) => i + 50);
const LOGIC: Record<number, PuzzleLogic<any, any>> = Object.fromEntries(BOOK.map((p) => [p.id, p.logic]));

function run(id: number, draft?: any): SolveOutput {
  const logic = LOGIC[id];
  return logic.solve(logic.parse(draft === undefined ? logic.defaultDraft : draft));
}

function allDrafts(id: number): any[] {
  const logic = LOGIC[id];
  return [logic.defaultDraft, ...(logic.presets ?? []).map((p) => p.draft)];
}

describe('book catalog integrity', () => {
  it('has exactly the 71 puzzles #1–#30 and #50–#90', () => {
    const ids = PUZZLES.map((p) => p.id).sort((a, b) => a - b);
    expect(ids).toEqual([...Array.from({ length: 30 }, (_, i) => i + 1), ...BOOK_IDS]);
    expect(PUZZLES.length).toBe(71);
    expect(BOOK.length).toBe(41);
  });

  it('has unique ids and slugs and every puzzle is fully wired', () => {
    const slugs = new Set<string>();
    for (const p of PUZZLES) {
      expect(PUZZLE_BY_ID[p.id], `lookup ${p.id}`).toBe(p);
      expect(slugs.has(p.slug), `duplicate slug ${p.slug}`).toBe(false);
      slugs.add(p.slug);
      expect(p.title.length).toBeGreaterThan(0);
      expect(p.statement.length).toBeGreaterThan(0);
      expect(p.tagline.length).toBeGreaterThan(0);
      expect(p.visualizer, `visualizer ${p.id}`).toBeTruthy();
      expect(typeof (p.logic as any).parse).toBe('function');
      expect(typeof (p.logic as any).solve).toBe('function');
    }
    expect(slugs.size).toBe(71);
  });

  it('assigns every puzzle a known category and difficulty', () => {
    const cats = new Set(['searching', 'dp', 'graph', 'greedy', 'math', 'matrix', 'backtracking']);
    const diffs = new Set(['Warm-up', 'Intermediate', 'Advanced', 'Expert']);
    const catCounts: Record<string, number> = {};
    for (const p of PUZZLES) {
      expect(cats.has(p.category), `category ${p.id}:${p.category}`).toBe(true);
      expect(diffs.has(p.difficulty), `difficulty ${p.id}:${p.difficulty}`).toBe(true);
      catCounts[p.category] = (catCounts[p.category] ?? 0) + 1;
    }
    // All seven explorer filters must return something.
    for (const c of cats) expect(catCounts[c] ?? 0, `category ${c} populated`).toBeGreaterThan(0);
  });

  it('book metadata carries the Java reference method and full learning content', () => {
    for (const p of BOOK) {
      expect(p.sourceMethod, `sourceMethod ${p.id}`).toContain('AlgorithmicPuzzlesBook.java');
      expect(p.sourceMethod, `source class ${p.id}`).toMatch(/^[a-zA-Z0-9]+\(\) \(AlgorithmicPuzzlesBook\.java\)$/);
      expect(p.algorithm.length).toBeGreaterThan(40);
      expect(p.objective.length).toBeGreaterThan(20);
      expect(p.learn.why.length).toBeGreaterThan(20);
      expect(p.learn.how.length).toBeGreaterThanOrEqual(2);
      expect(p.timeComplexity.length).toBeGreaterThan(0);
      expect(p.spaceComplexity.length).toBeGreaterThan(0);
      expect(Array.isArray(p.sourceNotes)).toBe(true);
    }
  });

  it('ships a complete, runnable Java reference snippet for every book puzzle', () => {
    expect(JAVA_BOOK_CLASS_NAME).toBe('AlgorithmicPuzzlesBook');
    const bookKeys = Object.keys(JAVA_BOOK_SOURCE)
      .map(Number)
      .sort((a, b) => a - b);
    expect(bookKeys).toEqual(BOOK_IDS);
    for (const p of BOOK) {
      const src = JAVA_BOOK_SOURCE[p.id];
      expect(typeof src, `source ${p.id}`).toBe('string');
      expect(src.length, `length ${p.id}`).toBeGreaterThan(500);
      expect(src, `header ${p.id}`).toContain('public class AlgorithmicPuzzlesBook {');
      expect(src, `imports ${p.id}`).toContain('import java.util.List;');
      const m = /^([a-zA-Z0-9]+)\(\) \(AlgorithmicPuzzlesBook\.java\)$/.exec(p.sourceMethod);
      expect(m, `method name ${p.id}`).toBeTruthy();
      expect(src, `method ${p.id}`).toContain(`public static void ${m![1]}()`);
      expect(src, `main ${p.id}`).toContain('public static void main(String[] args)');
      expect(src, `call ${p.id}`).toContain(`${m![1]}();`);
      // The per-puzzle map is merged into the shared Java source map used by the UI.
      expect(JAVA_SOURCE[p.id]).toBe(src);
    }
  });
});

describe('book engine contract (defaults and presets)', () => {
  for (const id of BOOK_IDS) {
    it(`P${id} defaults and presets parse, solve, and satisfy the trace contract`, () => {
      const seen = new Set<string>();
      for (const draft of allDrafts(id)) {
        const key = JSON.stringify(draft);
        if (seen.has(key)) continue;
        seen.add(key);
        const raw = run(id, draft);

        expect(Number.isFinite(raw.totalSteps), `totalSteps ${id}`).toBe(true);
        expect(raw.totalSteps).toBeGreaterThanOrEqual(1);
        expect(raw.frames.length).toBeGreaterThan(0);
        expect(raw.sampled).toBe(raw.frames.length < raw.totalSteps);

        // Trace invariants: strictly increasing steps, final frame is the last action.
        for (let i = 1; i < raw.frames.length; i++) {
          expect(raw.frames[i].step, `step order ${id}`).toBeGreaterThan(raw.frames[i - 1].step);
        }
        const last = raw.frames[raw.frames.length - 1];
        expect(last.step, `final frame ${id}`).toBe(raw.totalSteps - 1);
        expect(raw.frames[0].step).toBeGreaterThanOrEqual(0);
        for (const f of raw.frames) {
          expect(typeof f.title).toBe('string');
          expect(f.title.length).toBeGreaterThan(0);
          expect(f.state, `state ${id}`).toBeTruthy();
          expect(typeof f.state.kind).toBe('string');
        }
        // Long traces must keep their key frames through sampling.
        if (raw.sampled) expect(raw.frames.some((f) => f.important), `important frames kept ${id}`).toBe(true);

        // Result payload.
        expect(raw.answer.length).toBeGreaterThan(0);
        expect(raw.summary.length).toBeGreaterThan(0);
        expect(raw.metrics.length).toBeGreaterThanOrEqual(2);
        for (const m of raw.metrics) expect(String(m.value).length).toBeGreaterThan(0);
        expect(raw.explanation.length).toBeGreaterThanOrEqual(5);
        for (const line of raw.explanation) expect(line.length).toBeGreaterThan(10);
        expect(raw.javaOutput.trim().length, `javaOutput ${id}`).toBeGreaterThan(0);

        // Checks are real computed booleans and all pass on valid input.
        expect(raw.checks, `checks ${id}`).toBeTruthy();
        expect(raw.checks!.length).toBeGreaterThanOrEqual(3);
        for (const c of raw.checks!) {
          expect(typeof c.ok, `ok type ${id}:${c.label}`).toBe('boolean');
          expect(c.ok, `check ${id}: ${c.label} = ${c.value}`).toBe(true);
          expect(c.label.length).toBeGreaterThan(0);
          expect(c.value.length).toBeGreaterThan(0);
        }
      }
    });

    it(`P${id} is pure and deterministic`, () => {
      const logic = LOGIC[id];
      const input = logic.parse(logic.defaultDraft);
      const a = logic.solve(input);
      const b = logic.solve(input);
      expect(a.answer).toBe(b.answer);
      expect(a.totalSteps).toBe(b.totalSteps);
      expect(a.sampled).toBe(b.sampled);
      expect(a.javaOutput).toBe(b.javaOutput);
      expect(a.frames.map((f) => f.step)).toEqual(b.frames.map((f) => f.step));
      expect(a.checks).toEqual(b.checks);
    });

    it(`P${id} has at least one preset and rejects an empty draft`, () => {
      const logic = LOGIC[id];
      expect((logic.presets ?? []).length).toBeGreaterThanOrEqual(1);
      expect(() => logic.parse({})).toThrow(InputError);
    });
  }
});

describe('book puzzles: invalid inputs throw InputError', () => {
  const cases: Array<[number, any]> = [
    [50, { black: 0, white: 0 }],
    [50, { black: -1, white: 3 }],
    [51, { n: 100, missing: 101 }],
    [51, { n: 100, missing: 0 }],
    [51, { n: 1, missing: 1 }],
    [52, { n: 0 }],
    [52, { n: 1.5 }],
    [53, { n: 12, fake: 13, genuine: 10, fakeWeight: 9 }],
    [53, { n: 12, fake: 1, genuine: 10, fakeWeight: 10 }],
    [54, { rows: 0, cols: 5 }],
    [55, { digits: 0 }],
    [56, { heightsText: '160, x' }],
    [56, { heightsText: '160' }],
    [57, { months: 0 }],
    [58, { seed: -1 }],
    [59, { black: 0 }],
    [60, { n: 1 }],
    [61, { n: 0 }],
    [62, { gridText: '1' }],
    [62, { gridText: '12;01' }],
    [63, { n: 0 }],
    [64, { pointsText: '1,2; 3,4' }],
    [64, { pointsText: '1,2; ' + Array.from({ length: 8 }, () => '0,0').join(';') }],
    [65, { code: '1021' }],
    [65, { code: '1' }],
    [66, { target: 0 }],
    [66, { target: 50 }],
    [66, { target: 2.5 }],
    [67, { a: 0, vessels: 3 }],
    [67, { a: 8, vessels: 1 }],
    [68, { digits: 0 }],
    [69, { n: 1 }],
    [70, { n: 0 }],
    [71, { n: 0 }],
    [72, { n: 0 }],
    [73, { first: 'cat' }],
    [74, { pointsText: '1,2; 3' }],
    [74, { pointsText: 'x,y' }],
    [75, { n: 1 }],
    [76, { n: 1 }],
    [77, { k: 0 }],
    [78, { n: 0 }],
    [79, { n: 0 }],
    [80, { n: 0 }],
    [81, { knowsText: '010;10' }],
    [81, { knowsText: '11;10' }],
    [82, { coins: 'THXA' }],
    [82, { coins: '' }],
    [83, { n: 0 }],
    [84, { pancakes: '1,1,2' }],
    [84, { pancakes: '1' }],
    [84, { pancakes: '1,x' }],
    [85, { n: 0 }],
    [86, { n: 0 }],
    [87, { n: 0 }],
    [88, { n: 0 }],
    [89, { n: 0 }],
    [90, { n: 0 }],
  ];

  for (const [id, draft] of cases) {
    it(`P${id} rejects ${JSON.stringify(draft)}`, () => {
      expect(() => LOGIC[id].parse(draft)).toThrow(InputError);
    });
  }
});

describe('book puzzles: mathematical spot checks', () => {
  const answer = (id: number, draft?: any) => run(id, draft ?? LOGIC[id].defaultDraft).answer;

  it('P50 Last Ball follows white-count parity', () => {
    expect(answer(50, { black: 20, white: 16 })).toContain('Black');
    expect(answer(50, { black: 20, white: 15 })).toContain('White');
    expect(answer(50, { black: 0, white: 5 })).toContain('White');
    expect(answer(50, { black: 5, white: 0 })).toContain('Black');
  });

  it('P51 Missing Number recovers the missing value', () => {
    expect(answer(51, { n: 100, missing: 37 })).toBe('Missing number = 37');
    expect(answer(51, { n: 100, missing: 73 })).toBe('Missing number = 73');
    expect(answer(51, { n: 10, missing: 6 })).toBe('Missing number = 6');
  });

  it('P52 Triangle Count matches 3·T(n−1) + T(n)', () => {
    // T(n) = 3·n(n−1)/2 + 1 = T(n−1) + 3(n−1) for n ≥ 2.
    const T = (n: number) => (3 * n * (n - 1)) / 2 + 1;
    for (const n of [1, 2, 4, 5, 10]) {
      expect(answer(52, { n })).toContain(`T(${n}) = ${T(n)} `);
    }
  });

  it('P53 Fake Coin finds the planted lighter coin', () => {
    for (const fake of [1, 5, 8, 12]) {
      const r = run(53, { n: 12, fake, genuine: 10, fakeWeight: 9 });
      expect(r.answer).toContain(`Fake coin = coin ${fake}`);
      expect(r.checks!.every((c) => c.ok)).toBe(true);
    }
  });

  it('P54 Board Cutting needs ceil(log2 rows) + ceil(log2 cols) cuts', () => {
    const ceillog = (n: number) => Math.ceil(Math.log2(n));
    for (const [rows, cols] of [[5, 7], [4, 8], [3, 3], [1, 9], [1, 1]]) {
      expect(answer(54, { rows, cols })).toContain(`${ceillog(rows) + ceillog(cols)} cuts`);
    }
  });

  it('P55 Odometer counts readings containing a 1 and total ones', () => {
    // d digits: 10^d − 9^d readings contain at least one 1; d·10^(d−1) ones in total.
    for (const d of [1, 2, 3, 6]) {
      const r = run(55, { digits: d });
      const readings = 10 ** d - 9 ** d;
      const ones = d * 10 ** (d - 1);
      expect(r.answer).toContain(readings.toLocaleString('en-US'));
      expect(r.answer).toContain(ones.toLocaleString('en-US'));
    }
  });

  it('P57 Rabbit pairs are Fibonacci numbers', () => {
    const fib = [0, 1];
    for (let i = 2; i <= 26; i++) fib.push(fib[i - 1] + fib[i - 2]);
    for (const m of [2, 6, 12, 24]) {
      const r = run(57, { months: m });
      expect(r.answer).toContain(`${fib[m + 1]} pairs`);
    }
  });

  it('P59 Hat prisoners step forward only at their own line-up', () => {
    for (const black of [1, 4, 7]) {
      const r = run(59, { black });
      expect(r.answer).toContain(`Line-up ${black}`);
      expect(r.checks!.every((c) => c.ok)).toBe(true);
    }
  });

  it('P60 Coins in a Triangle moves M(n) = floor(n/2)·ceil(n/2) coins', () => {
    for (const n of [2, 3, 4, 5, 8]) {
      const r = run(60, { n });
      const m = Math.floor(n / 2) * Math.ceil(n / 2);
      expect(r.answer).toMatch(new RegExp(`${m} coins? moved`));
    }
  });

  it('P63 Pluses and Minuses matches the n mod 4 classification', () => {
    for (const n of [3, 4, 7, 8]) {
      expect(answer(63, { n })).toMatch(/^0 = /);
    }
    for (const n of [5, 6]) {
      expect(answer(63, { n })).toContain(`No solution for n = ${n}`);
    }
  });

  it('P65 Code Guessing reconstructs the exact secret binary code', () => {
    for (const code of ['10', '0000', '1111', '10110', '1101001']) {
      const r = run(65, { code });
      expect(r.answer).toBe(`Secret code = ${code} (found with ${code.length} questions)`);
    }
  });

  it('P66 Remaining Number: odd targets succeed, even targets are impossible', () => {
    for (const t of [1, 25, 37, 49]) {
      const r = run(66, { target: t });
      expect(r.answer).toContain(String(t));
      expect(r.checks!.every((c) => c.ok)).toBe(true);
    }
    for (const t of [2, 24, 48]) {
      expect(run(66, { target: t }).answer).toContain('Impossible');
    }
  });

  it('P67 Averaging Down yields a / 2^(V−1)', () => {
    const cases: Array<[number, number, string]> = [
      [16, 10, '1/32'],
      [16, 4, '2'],
      [10, 2, '5'],
      [3, 5, '3/16'],
    ];
    for (const [a, vessels, expected] of cases) {
      expect(answer(67, { a, vessels })).toContain(`= ${expected} = a / 2^${vessels - 1}`);
    }
  });

  it('P68 Total digit sum of 1..10^d is d·45·10^(d−1) + 1', () => {
    // For d = 6 the app returns 27,000,001 for 1..1,000,000 (closed form + 1).
    const r = run(68, { digits: 6 });
    expect(r.answer).toContain('27,000,001');
    expect(run(68, { digits: 2 }).answer).toContain('901');
    expect(run(68, { digits: 3 }).answer).toContain('13,501');
  });

  it('P69 Chips on Sectors succeeds iff n is odd or a multiple of 4', () => {
    for (const n of [3, 4, 5, 7, 8, 9, 12]) expect(answer(69, { n })).toMatch(/^Yes/);
    for (const n of [2, 6, 10, 14]) expect(answer(69, { n })).toContain('Impossible');
  });

  it('P70 Jumping into Pairs: only even n ≥ 8 are solvable, in n/2 moves', () => {
    for (const n of [8, 10, 12, 20]) {
      expect(answer(70, { n })).toContain(`${n / 2} moves`);
    }
    for (const n of [2, 4, 6, 7, 9]) expect(answer(70, { n })).toBe(`No solution for n = ${n}`);
  });

  it('P71 Marking Cells I: legal sizes are 4, 7 and all n ≥ 8', () => {
    for (const n of [4, 7, 8, 10, 11, 13]) {
      const r = run(71, { n });
      expect(r.answer).toContain(`${n} cells marked`);
      expect(r.checks!.every((c) => c.ok)).toBe(true);
    }
    for (const n of [1, 2, 3, 5, 6, 9]) expect(answer(71, { n })).toBe(`Impossible for n = ${n}`);
  });

  it('P72 Marking Cells II: only even n are solvable', () => {
    for (const n of [2, 4, 6, 8, 10, 16]) {
      const r = run(72, { n });
      expect(r.answer).toContain(`${n} cells marked`);
      expect(r.checks!.every((c) => c.ok)).toBe(true);
    }
    for (const n of [1, 3, 5, 9, 17]) expect(answer(72, { n })).toBe(`Impossible for odd n = ${n}`);
  });

  it('P73 Rooster Chase: capture when the rooster starts, evasion when the farmer starts', () => {
    expect(answer(73, { first: 'rooster' })).toContain('Captured in 13 farmer moves');
    expect(answer(73, { first: 'farmer' })).toContain('Impossible');
  });

  it('P74 Site Selection: Manhattan median minimises the total distance', () => {
    // The book instance: total = 26 at (5,5).
    expect(answer(74)).toContain('Site (5, 5)');
    expect(answer(74)).toContain('26');
    const single = run(74, { pointsText: '3,7' });
    expect(single.answer).toContain('Site (3, 7)');
    expect(single.answer).toContain('0');
  });

  it('P76 Rook tour visits n² squares in 2n − 1 moves', () => {
    for (const n of [2, 3, 5, 8, 12]) {
      const r = run(76, { n });
      expect(r.answer).toContain(`${2 * n - 1} moves`);
      expect(r.answer).toContain(`${n * n} squares`);
    }
  });

  it('P78 Tiling with Straight Trominoes covers the whole board', () => {
    for (const n of [4, 5, 6, 7, 8, 9]) {
      const r = run(78, { n });
      expect(r.answer).toMatch(/^Yes/);
      expect(r.checks!.every((c) => c.ok)).toBe(true);
    }
  });

  it('P79 Locker Doors: open lockers are the perfect squares', () => {
    for (const n of [1, 10, 20, 25, 100]) {
      const expected = Array.from({ length: Math.floor(Math.sqrt(n)) }, (_, i) => (i + 1) ** 2);
      const r = run(79, { n });
      expect(r.answer).toContain(`${expected.length} open doors`);
      expect(r.answer).toContain(expected.join(', '));
    }
  });

  it('P82 Heads Up needs one move per maximal tail block', () => {
    expect(answer(82, { coins: 'THHTTHTH' })).toContain('3 moves');
    expect(answer(82, { coins: 'HHHHHH' })).toContain('0 moves');
    expect(answer(82, { coins: 'TTTTTT' })).toContain('1 move');
    expect(answer(82, { coins: 'THTHTH' })).toContain('3 moves');
  });

  it('P83 Restricted Tower of Hanoi needs exactly 3^n − 1 moves', () => {
    for (const n of [1, 3, 4, 5]) {
      const r = run(83, { n });
      expect(r.answer).toContain(`${3 ** n - 1} moves = 3^${n} − 1`);
      expect(r.checks!.every((c) => c.ok)).toBe(true);
    }
  });

  it('P84 Pancake Sorting sorts within the 2n − 3 flip bound', () => {
    for (const pancakes of ['3,1,4,2,6,5', '1,5,2,3,6,7,4', '1,2', '6,5,4,3,2,1', '4,2,7,1,5,3,6']) {
      const arr = pancakes.split(',').map(Number);
      const r = run(84, { pancakes });
      const m = /Sorted in (\d+) flips?/.exec(r.answer);
      expect(m, `answer format for ${pancakes}`).toBeTruthy();
      expect(Number(m![1])).toBeLessThanOrEqual(2 * arr.length - 3);
      expect(r.checks!.every((c) => c.ok)).toBe(true);
    }
  });

  it('P85 Rumor Spreading I uses 2n − 2 messages for n ≥ 2 and makes everyone know all', () => {
    for (const n of [2, 3, 5, 8, 12]) {
      const r = run(85, { n });
      expect(r.answer).toContain(`${2 * n - 2} messages = 2n − 2`);
      expect(r.checks!.every((c) => c.ok)).toBe(true);
    }
    expect(run(85, { n: 1 }).answer).toContain('0 messages');
  });

  it('P86 Rumor Spreading II uses 2n − 4 conversations, with the small cases 0, 1, 3', () => {
    for (const n of [4, 5, 6, 8, 12]) {
      const r = run(86, { n });
      expect(r.answer).toContain(`${2 * n - 4} conversations = 2n − 4`);
      expect(r.checks!.every((c) => c.ok), `all-know checks n=${n}`).toBe(true);
    }
    expect(run(86, { n: 3 }).answer).toContain('3 conversations');
    expect(run(86, { n: 2 }).answer).toContain('1 conversation');
    expect(run(86, { n: 1 }).answer).toContain('0 conversations');
  });

  it('P87 Upside-down glasses: even n solvable in n moves, odd n impossible', () => {
    for (const n of [2, 4, 6, 8, 12]) expect(answer(87, { n })).toContain(`${n} moves (minimum)`);
    for (const n of [1, 3, 5, 7]) expect(answer(87, { n })).toContain(`Impossible for odd n = ${n}`);
  });

  it('P88 Toads and Frogs needs n² + 2n moves and reaches the swapped board', () => {
    for (const n of [1, 2, 3, 4, 6, 7]) {
      const r = run(88, { n });
      expect(r.answer).toContain(`${n * n + 2 * n} moves`);
      expect(r.checks!.every((c) => c.ok)).toBe(true);
    }
  });

  it('P89 Counter Exchange takes 2n(n+1)(n+2) moves and reaches the swapped board', () => {
    for (const n of [1, 2, 3, 4, 5]) {
      const r = run(89, { n });
      const total = 2 * n * (n + 1) * (n + 2);
      expect(r.answer).toContain(`${total} moves`);
      expect(r.checks!.every((c) => c.ok), `p89 checks n=${n}`).toBe(true);
    }
  });

  it('P90 Seating Rearrangements lists n! seatings with n! − 1 adjacent swaps', () => {
    const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
    for (const n of [1, 2, 3, 4, 5]) {
      const r = run(90, { n });
      expect(r.answer).toContain(`${fact(n) - 1} adjacent swaps`);
      expect(r.answer).toContain(`${fact(n)} = ${n}!`);
      expect(r.checks!.every((c) => c.ok), `p90 checks n=${n}`).toBe(true);
    }
  });

  it('P58 Sort Twice leaves rows sorted after the two-pass column sort', () => {
    const r = run(58, { seed: 7 });
    expect(r.answer).toContain('rows are already sorted');
    expect(r.checks!.every((c) => c.ok)).toBe(true);
  });

  it('P56 Recruits: monotone order is optimal, Schweik order is not', () => {
    const r = run(56);
    expect(r.answer).toContain('30/7');
    expect(r.answer.toLowerCase()).toContain('no');
    expect(r.checks!.every((c) => c.ok)).toBe(true);
  });

  it('P64 Octagons: simple octagons are produced for valid point sets', () => {
    for (const draft of allDrafts(64)) {
      const r = run(64, draft);
      expect(r.answer).toMatch(/simple octagons? from \d+ points/);
      expect(r.checks!.every((c) => c.ok)).toBe(true);
    }
  });

  it('P75 Gas Station Tour matches the parity classification', () => {
    for (const draft of allDrafts(75)) {
      const r = run(75, draft);
      expect(r.answer).toMatch(/^Yes/);
      expect(r.checks!.every((c) => c.ok)).toBe(true);
    }
  });

  it('P80 Prince tour visits every cell once', () => {
    for (const draft of allDrafts(80)) {
      const r = run(80, draft);
      expect(r.answer).toMatch(/prince tour exists/);
      expect(r.checks!.every((c) => c.ok)).toBe(true);
    }
  });

  it('P81 Celebrity matches the full-matrix scan', () => {
    for (const draft of allDrafts(81)) {
      const r = run(81, draft);
      expect(r.answer).toMatch(/Celebrity is P\d+|No celebrity exists/);
      expect(r.checks!.every((c) => c.ok)).toBe(true);
    }
  });

  it('P62 Collect Coins reports the maximum collectible count', () => {
    const r = run(62);
    expect(r.answer).toContain('Maximum 5 coins');
    expect(r.checks!.every((c) => c.ok)).toBe(true);
  });
});
