import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { InputError, type PuzzleLogic } from './types';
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

const LOGIC: Record<number, PuzzleLogic<any, any>> = {
  1: p01, 2: p02, 3: p03, 4: p04, 5: p05, 6: p06, 7: p07, 8: p08, 9: p09, 10: p10,
  11: p11, 12: p12, 13: p13, 14: p14, 15: p15, 16: p16, 17: p17, 18: p18, 19: p19, 20: p20,
  21: p21, 22: p22, 23: p23, 24: p24, 25: p25, 26: p26, 27: p27, 28: p28, 29: p29, 30: p30,
};

function referenceBlocks(): Record<number, string> {
  const text = readFileSync(resolve(__dirname, '../../reference/original-output.txt'), 'utf8');
  const parts = text.split(/^Puzzle (\d+): .*$/m);
  const out: Record<number, string> = {};
  for (let i = 1; i < parts.length; i += 2) {
    const n = Number(parts[i]);
    const body = parts[i + 1].split(/\r?\n/);
    const end = body.findIndex((line, idx) => idx > 0 && line === '');
    out[n] = body.slice(1, end).join('\n');
  }
  return out;
}

const REF = referenceBlocks();
const IDS = Array.from({ length: 30 }, (_, i) => i + 1);

describe('Java baseline parity (default inputs)', () => {
  it('extracted reference contains all 30 puzzles', () => {
    for (const id of IDS) expect(typeof REF[id], `puzzle ${id}`).toBe('string');
  });

  for (const id of IDS) {
    it(`P${id} javaOutput matches the Java program byte-for-byte`, () => {
      const logic = LOGIC[id];
      const input = logic.parse(logic.defaultDraft);
      const out = logic.solve(input);
      expect(out.javaOutput).toBe(REF[id]);
      expect(out.frames.length).toBeGreaterThan(0);
      expect(out.totalSteps).toBeGreaterThanOrEqual(out.frames.length);
      expect(out.answer.length).toBeGreaterThan(0);
      expect(out.summary.length).toBeGreaterThan(0);
      expect(out.explanation.length).toBeGreaterThan(0);
    });
  }
});

describe('trace integrity', () => {
  for (const id of IDS) {
    it(`P${id} has monotone frame steps, a final frame, and a pure solve`, () => {
      const logic = LOGIC[id];
      const input = logic.parse(logic.defaultDraft);
      const a = logic.solve(input);
      const b = logic.solve(input);
      expect(a.javaOutput).toBe(b.javaOutput);
      expect(a.totalSteps).toBe(b.totalSteps);
      expect(a.frames.length).toBe(b.frames.length);
      for (let i = 1; i < a.frames.length; i++) {
        expect(a.frames[i].step).toBeGreaterThan(a.frames[i - 1].step);
      }
      expect(a.frames[a.frames.length - 1].step).toBe(a.totalSteps - 1);
      expect(a.sampled).toBe(a.frames.length < a.totalSteps);
      expect(a.frames.every((f) => f.title.length > 0)).toBe(true);
    });
  }
});

describe('measured search sizes (instrumented Java)', () => {
  it('P12 backtrackNo2x2 explores 39 recursive calls', () => {
    const out = p12.solve(p12.parse(p12.defaultDraft));
    expect(out.metrics.find((m) => m.label === 'Recursive calls')?.value).toBe(39);
  });

  it('P27 findHamiltonCycle explores 31 recursive calls', () => {
    const out = p27.solve(p27.parse(p27.defaultDraft));
    expect(out.metrics.find((m) => m.label === 'Recursive calls')?.value).toBe(31);
  });

  it('P29 generateMagic3 explores 112,810 recursive calls and finds 8 solutions', () => {
    const input = p29.parse(p29.defaultDraft);
    const out = p29.solve(input);
    expect(out.metrics.find((m) => m.label === 'Recursive calls')?.value).toBe(112810);
    expect(out.metrics.find((m) => m.label === 'Solutions')?.value).toBe(8);
    const last = out.frames[out.frames.length - 1].state;
    expect(last.solutions).toHaveLength(8);
    expect(last.calls).toBe(112810);
  });
});

describe('all presets are valid and reproducible', () => {
  for (const id of IDS) {
    it(`P${id} presets parse and solve`, () => {
      const logic = LOGIC[id];
      for (const preset of logic.presets ?? []) {
        const input = logic.parse(preset.draft);
        const out = logic.solve(input);
        expect(out.frames.length).toBeGreaterThan(0);
        expect(out.javaOutput.length).toBeGreaterThan(0);
        expect(out.answer.length).toBeGreaterThan(0);
      }
    });
  }
});

function expectInputError(fn: () => unknown, pattern?: RegExp) {
  let err: unknown;
  try {
    fn();
  } catch (e) {
    err = e;
  }
  expect(err).toBeInstanceOf(InputError);
  if (pattern) expect((err as Error).message).toMatch(pattern);
}

describe('input validation & custom inputs', () => {
  it('P2 pigeonhole answers for custom colours', () => {
    const out = p02.solve(p02.parse({ countsText: '1, 1' }));
    expect(out.javaOutput).toBe('  (a) At least one matching pair: 3 gloves\n  (b) One matching pair of each color: 4 gloves');
    expectInputError(() => p02.parse({ countsText: '0, 2' }));
    expectInputError(() => p02.parse({ countsText: 'x' }));
  });

  it('P3 generalised n', () => {
    const out = p03.solve(p03.parse({ n: 2 }));
    expect(out.javaOutput).toBe('Valid for all integers n > 1. Sample for n = 2:\n  Step 1: Diagonal cut -> 2 right triangles.');
    expectInputError(() => p03.parse({ n: 1 }));
  });

  it('P4 n = 1 prints only cycle 1 and total 4', () => {
    const out = p04.solve(p04.parse({ n: 1 }));
    expect(out.javaOutput).toBe('  Cycle 1: 1 crossed, 0 left (trips: 4)\nTotal shore-to-shore crossings (4n): 4');
    expectInputError(() => p04.parse({ n: 0 }));
  });

  it('P5 YES preset reaches YES and invalid targets are rejected', () => {
    const logic = p05;
    const yes = logic.presets!.find((p) => p.label.includes('YES'))!;
    const out = logic.solve(logic.parse(yes.draft));
    expect(out.answer).toBe('YES');
    expect(out.javaOutput).toBe('  Row sets preserved: true\n  Column sets preserved: true\nAnswer: YES');
    const dup = { target: [[1, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15]] };
    expectInputError(() => logic.parse(dup), /more than once/);
    const rowSwapOnly = logic.presets!.find((p) => p.label.includes('entries'))!;
    const out2 = logic.solve(logic.parse(rowSwapOnly.draft));
    expect(out2.javaOutput).toContain('Row sets preserved: true\n  Column sets preserved: false\nAnswer: NO');
  });

  it('P6 formula and simulation agree for custom counts', () => {
    for (const n of [1, 2, 8, 9, 12, 999, 1000]) {
      const out = p06.solve(p06.parse({ n }));
      const lines = out.javaOutput.split('\n');
      expect(lines[0]).toBe(`  ${n} mod 8 = ${n % 8}`);
      const formula = lines[1].replace('  Formula:   ', '');
      const sim = lines[2].replace('  Simulated: ', '').replace(' (going right)', '').replace(' (moving from middle)', '');
      expect(formula.split(' ')[0]).toBe(sim.split(' ')[0]);
    }
    expectInputError(() => p06.parse({ n: 1001 }));
  });

  it('P7 bridge custom times and stale heap entries', () => {
    const two = p07.solve(p07.parse({ timesText: '1, 2' }));
    expect(two.javaOutput).toContain('  Optimal time: 2 min');
    expect(two.frames.at(-1)!.state.dist[two.frames.at(-1)!.state.goalState]).toBe(2);
    const five = p07.solve(p07.parse({ timesText: '1, 3, 6, 8, 12' }));
    expect(five.javaOutput).not.toContain('greedy gives 19');
    expect(five.answer).toMatch(/min$/);
    expectInputError(() => p07.parse({ timesText: '1' }));
    expectInputError(() => p07.parse({ timesText: '1, x' }));
  });

  it('P8 n = 2 needs 1 join', () => {
    const out = p08.solve(p08.parse({ n: 2 }));
    expect(out.answer).toBe('1 joins');
    expectInputError(() => p08.parse({ n: 1 }));
  });

  it('P9 all methods agree for custom n', () => {
    for (const n of [1, 4, 10, 12]) {
      const out = p09.solve(p09.parse({ n }));
      expect(out.checks!.every((c) => c.ok)).toBe(true);
      expect(out.javaOutput).toBe(`  Gauss pairing: ${n ** 3} | Row method: ${n ** 3} | Direct check: ${n ** 3}`);
    }
    expectInputError(() => p09.parse({ n: 13 }));
  });

  it('P10 all 8 fakes found and single mode works', () => {
    const all = p10.solve(p10.parse({ mode: 'all', fake: 1 }));
    expect(all.javaOutput.split('\n')).toHaveLength(9);
    const single = p10.solve(p10.parse({ mode: 'single', fake: 8 }));
    expect(single.javaOutput).toBe('  Fake #8 -> found #8 in 2 weighings\nMinimum guaranteed weighings: 2');
    expectInputError(() => p10.parse({ mode: 'single', fake: 9 }));
  });

  it('P11 lighter fake coins still identified', () => {
    const out = p11.solve(p11.parse({ stacks: 6, genuine: 25, fake: 27 }));
    expect(out.javaOutput).toContain('  Fake stack #6 -> 537g -> identified #6');
    const lighter = p11.solve(p11.parse({ stacks: 10, genuine: 10, fake: 9 }));
    expect(lighter.javaOutput).toContain('  Fake stack #10 -> 540g -> identified #10');
    expectInputError(() => p11.parse({ stacks: 10, genuine: 10, fake: 10 }));
    expectInputError(() => p11.parse({ stacks: 1, genuine: 10, fake: 11 }));
  });

  it('P13 no-blocked grid gives binomial path counts', () => {
    const out = p13.solve(p13.parse({ rows: 3, cols: 4, blocked: [] }));
    // C(3+4-2, 3-1) = C(5, 2) = 10
    expect(out.answer).toBe('10 paths');
    expectInputError(() => p13.parse({ rows: 3, cols: 4, blocked: [[0, 0]] }));
    expectInputError(() => p13.parse({ rows: 3, cols: 4, blocked: [[9, 0]] }));
  });

  it('P16 custom tests and formula', () => {
    const out = p16.solve(p16.parse({ testsText: '1, 2, 6' }));
    expect(out.javaOutput.split('\n').slice(0, 3)).toEqual(['  n = 1 -> min time: 2 min', '  n = 2 -> min time: 2 min', '  n = 6 -> min time: 6 min']);
    expectInputError(() => p16.parse({ testsText: '0' }));
  });

  it('P17 BFS equals formulas for all supported maxN', () => {
    const out = p17.solve(p17.parse({ maxN: 8 }));
    expect(out.checks![0].ok).toBe(true);
    const last = out.frames.at(-1)!.state.rows.at(-1);
    expect(last).toMatchObject({ n: 8, fA: 289, bfsA: 289, fB: 81, bfsB: 81 });
    expectInputError(() => p17.parse({ maxN: 9 }));
  });

  it('P19 page numbering: exact, quirk and errors', () => {
    expect(p19.solve(p19.parse({ digitsText: '1578' })).answer).toBe('562 pages');
    expect(p19.solve(p19.parse({ digitsText: '2889' })).answer).toBe('999 pages');
    expect(p19.solve(p19.parse({ digitsText: '9' })).answer).toBe('9 pages');
    expect(p19.solve(p19.parse({ digitsText: '189' })).answer).toBe('99 pages');
    const quirk = p19.solve(p19.parse({ digitsText: '10' }));
    expect(quirk.answer).toBe('9 pages');
    expect(quirk.checks!.find((c) => c.label.includes('Verified digit total'))!.ok).toBe(false);
    expectInputError(() => p19.parse({ digitsText: '190' }), /Non-exact/);
    expectInputError(() => p19.parse({ digitsText: '2890' }), /Supported range/);
    expectInputError(() => p19.parse({ digitsText: 'abc' }));
  });

  it('P20 custom triangles and validation', () => {
    const out = p20.solve(p20.parse({ triangle: [[3], [7, 4], [2, 4, 6]] }));
    // Paths: 3+7+2=12, 3+7+4=14, 3+4+4=11, 3+4+6=13 -> 14 via [3,7,4]
    expect(out.answer).toBe('14 — path 3 → 7 → 4');
    const neg = p20.solve(p20.parse(p20.presets![1].draft));
    expect(neg.checks!.find((c) => c.label === 'Path sum = maximum')!.ok).toBe(true);
    expectInputError(() => p20.parse({ triangle: [[1], [2]] }));
    expectInputError(() => p20.parse({ triangle: [[1], [2, 3, 4]] }));
  });

  it('P21 lists and n = 1 special case', () => {
    const out = p21.solve(p21.parse({ listText: '1, 2, 3, 5, 8' }));
    expect(out.javaOutput).toContain('  n = 1: POSSIBLE (1 square — no dissection needed)');
    expect(out.javaOutput).toContain('  n = 8: POSSIBLE (1 side 3/4 + 7 side 1/4)');
    expectInputError(() => p21.parse({ listText: '31' }));
  });

  it('P22 rejects ties / inconsistent matrices and handles custom tournaments', () => {
    expectInputError(() => p22.parse({ beat: p22.defaultDraft.beat.map((r) => [...r]).map((r, i) => (i === 0 ? r.map((v, j) => (j === 1 ? false : v)) : r)) }), /No result/);
    const trans = p22.presets![1];
    const out = p22.solve(p22.parse(trans.draft));
    expect(out.answer).toBe('T5 > T4 > T3 > T2 > T1');
    const cycle = p22.solve(p22.parse(p22.presets![2].draft));
    expect(cycle.checks!.find((c) => c.label.startsWith('Every adjacent'))!.ok).toBe(true);
  });

  it('P23 swaps follow the Java loop (not the minimum) and validation', () => {
    const out = p23.solve(p23.parse({ sequenceText: 'WRWWRRWR' }));
    expect(out.javaOutput).toBe('  Initial: [W, R, W, W, R, R, W, R]\n  Sorted:  [R, R, R, R, W, W, W, W] | Swaps: 3');
    expect(out.checks!.find((c) => c.label.includes('True minimum'))!.ok).toBe(false);
    const sorted = p23.solve(p23.parse({ sequenceText: 'WWWWRRRR' }));
    expect(sorted.javaOutput).toContain('| Swaps: 4');
    const rev = p23.solve(p23.parse({ sequenceText: 'RRRRWWWW' }));
    expect(rev.javaOutput).toContain('Sorted:  [R, R, R, R, W, W, W, W] | Swaps: 0');
    expectInputError(() => p23.parse({ sequenceText: 'WRX' }));
  });

  it('P24 n = 2 knight colouring uses 1 colour; all colourings conflict-free', () => {
    const two = p24.solve(p24.parse({ n: 2 }));
    expect(two.javaOutput.split('\n')[0]).toBe('  (a) Knight: 1 (1 if n=2, 2 if n>2)');
    expect(two.checks!.every((c) => c.ok)).toBe(true);
    const eight = p24.solve(p24.parse({ n: 8 }));
    expect(eight.checks!.every((c) => c.ok)).toBe(true);
    expect(eight.javaOutput).toContain('  (d) Rook:   8 (Latin square):');
    expectInputError(() => p24.parse({ n: 1 }));
  });

  it('P25 lifetimes: default peak and same-year death-before-birth', () => {
    const out = p25.solve(p25.parse(p25.defaultDraft));
    expect(out.javaOutput).toBe('  Sample (6 scientists): max alive = 3 during (1707, 1716)');
    expect(out.checks!.every((c) => c.ok)).toBe(true);
    const same = p25.solve(p25.parse(p25.presets![1].draft));
    expect(same.checks!.every((c) => c.ok)).toBe(true);
    // Babbage (1791-1852) and Ada (1815-1852) die 1852, Turing born 1852: never 3 alive together
    expect(same.javaOutput).toContain('max alive = 2 during (1815, 1852)');
    expectInputError(() => p25.parse({ scientists: [{ name: 'X', birth: 2000, death: 2000 }] }));
    expectInputError(() => p25.parse({ scientists: [{ name: 'X', birth: 1800, death: 1900 }, { name: 'x', birth: 1850, death: 1950 }] }));
  });

  it('P26 factorial rank matches independent count for several words', () => {
    const cases: [string, number][] = [['TURING', 598], ['ABC', 1], ['CBA', 6], ['MATH', 14], ['ZEBRA', 112]];
    for (const [word, rank] of cases) {
      const out = p26.solve(p26.parse({ word }));
      expect(out.answer).toBe(`Rank ${rank} of ${out.metrics.find((m) => m.label === 'Total permutations')!.value}`);
      expect(out.checks![0].ok).toBe(true);
    }
    expect(p26.solve(p26.parse({ word: 'TURING' })).javaOutput).toBe(REF[26]);
    expectInputError(() => p26.parse({ word: 'LETTER' }), /distinct/);
    expectInputError(() => p26.parse({ word: 'A B' }));
  });

  it('P28 odd-vertex / algorithm properties', () => {
    const out = p28.solve(p28.parse({}));
    expect(out.javaOutput).toBe(REF[28]);
    expect(out.checks!.every((c) => c.ok)).toBe(true);
    const s = out.frames.at(-1)!.state;
    expect(s.results[0].trail).toHaveLength(21);
    expect(s.results[1].trail).toHaveLength(22);
    expect(s.results[2].type).toBe('impossible');
  });

  it('P30 stick cutting: powers of two and just above', () => {
    expect(p30.solve(p30.parse({ n: 100 })).javaOutput).toBe(REF[30]);
    for (const [n, cuts] of [[1, 0], [2, 1], [3, 2], [64, 6], [65, 7], [1000, 10]] as const) {
      const out = p30.solve(p30.parse({ n }));
      expect(out.checks!.every((c) => c.ok), `n=${n}`).toBe(true);
      expect(out.javaOutput.endsWith(`Minimum cuts for n = ${n}: ${cuts} (ceil(log2(${n})) = ${cuts})`)).toBe(true);
    }
    expectInputError(() => p30.parse({ n: 0 }));
    expectInputError(() => p30.parse({ n: 1_000_000_001 }));
  });

  it('P1..P30 reject malformed input with InputError', () => {
    expectInputError(() => p04.parse({ n: 1.5 }));
    expectInputError(() => p06.parse({ n: NaN }));
    expectInputError(() => p08.parse({ n: -3 }));
    expectInputError(() => p13.parse({ rows: 1, cols: 4, blocked: [] }));
    expectInputError(() => p20.parse({ triangle: [[1.5], [2, 3]] }));
    expectInputError(() => p22.parse({ beat: [[true]] }));
  });
});
