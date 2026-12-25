import { InputError } from '../types';

/** Shared parsers, formatters and small helpers for the book puzzles #50–#90. */

export function reqInt(value: any, name: string, min: number, max: number): number {
  if (value === '' || value === null || value === undefined) throw new InputError(`Enter ${name}.`);
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n) || !Number.isInteger(n)) throw new InputError(`${cap(name)} must be a whole number.`);
  if (n < min || n > max) throw new InputError(`${cap(name)} must be between ${min} and ${max}.`);
  return n;
}

export function cap(s: string): string {
  return s.length ? s[0].toUpperCase() + s.slice(1) : s;
}

export function intList(
  text: any,
  name: string,
  opts: { min: number; max: number; countMin: number; countMax: number; distinct?: boolean },
): number[] {
  if (typeof text !== 'string' || text.trim() === '') throw new InputError(`Enter ${name}.`);
  const parts = text.split(/[\s,;]+/).filter((p) => p.length > 0);
  const values = parts.map((p) => {
    if (!/^[+-]?\d+$/.test(p)) throw new InputError(`${cap(name)} must contain whole numbers only (got “${p}”).`);
    return Number(p);
  });
  if (values.length < opts.countMin || values.length > opts.countMax) {
    throw new InputError(`${cap(name)} needs ${opts.countMin === opts.countMax ? opts.countMin : `${opts.countMin}–${opts.countMax}`} numbers (got ${values.length}).`);
  }
  for (const v of values) {
    if (v < opts.min || v > opts.max) throw new InputError(`Each number in ${name} must be between ${opts.min} and ${opts.max}.`);
  }
  if (opts.distinct && new Set(values).size !== values.length) throw new InputError(`${cap(name)} must contain distinct numbers.`);
  return values;
}

/** Parse a grid of 0/1 values. Rows are separated by ';' or newlines. */
export function bitRows(text: any, name: string): number[][] {
  if (typeof text !== 'string' || text.trim() === '') throw new InputError(`Enter ${name}.`);
  const rows = text
    .split(/[;\n\r]+/)
    .map((r) => r.trim())
    .filter((r) => r.length > 0)
    .map((row) => {
      // Accept both compact rows ("100101") and spaced/comma rows ("1 0 0 1 0 1").
      const parts = /[\s,]/.test(row) ? row.split(/[\s,]+/).filter(Boolean) : row.split('');
      return parts.map((p) => {
        if (p !== '0' && p !== '1') throw new InputError(`${cap(name)} may contain only 0 and 1 (got “${p}”).`);
        return Number(p);
      });
    });
  if (rows.length === 0) throw new InputError(`Enter ${name}.`);
  const cols = rows[0].length;
  if (rows.some((r) => r.length !== cols)) throw new InputError(`Every row of ${name} must have the same number of entries.`);
  return rows;
}

export function gcd(a: number, b: number): number {
  a = Math.abs(a); b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

export function frac(num: number, den: number): string {
  if (num === 0) return '0';
  const g = gcd(num, den);
  const n = num / g, d = den / g;
  return d === 1 ? `${n}` : `${n}/${d}`;
}

export function factorial(n: number): number {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

export function combinations(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

export function ceilLog2(n: number): number {
  if (n <= 1) return 0;
  let k = 0, p = 1;
  while (p < n) { p *= 2; k++; }
  return k;
}

/** Deterministic 32-bit PRNG (mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(arr: T[], rand: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export type LineMove = { from: number; to: number; jump: boolean; piece: 'T' | 'F' };

/**
 * Greedy one-dimensional Toads-and-Frogs solution (used by #88 and #89).
 * T moves right, F moves left. Whenever a jump is available it is taken
 * (it is unique); otherwise the next slide from the palindrome schedule
 * T,F,T,F,... followed by its reverse is performed.
 * Returns n²+2n moves that transform T^n _ F^n into F^n _ T^n.
 */
export function lineMoves(n: number): LineMove[] {
  const board = Array.from({ length: 2 * n + 1 }, (_, i) => (i < n ? 'T' : i === n ? '_' : 'F')) as ('T' | 'F' | '_')[];
  const first: ('T' | 'F')[] = Array.from({ length: n }, (_, i) => (i % 2 === 0 ? 'T' : 'F'));
  const slides = [...first, ...[...first].reverse()];
  let si = 0;
  const out: LineMove[] = [];
  const guard = 4 * n * n + 20;
  while (board.includes('_') && out.length < guard) {
    let jump: LineMove | null = null;
    for (let i = 0; i < board.length && !jump; i++) {
      if (board[i] === 'T' && i + 2 < board.length && board[i + 1] === 'F' && board[i + 2] === '_') {
        jump = { from: i, to: i + 2, jump: true, piece: 'T' };
      } else if (board[i] === 'F' && i - 2 >= 0 && board[i - 1] === 'T' && board[i - 2] === '_') {
        jump = { from: i, to: i - 2, jump: true, piece: 'F' };
      }
    }
    if (jump) {
      board[jump.to] = jump.piece;
      board[jump.from] = '_';
      out.push(jump);
      continue;
    }
    if (si >= slides.length) break;
    const piece = slides[si++];
    const hole = board.indexOf('_');
    if (piece === 'T' && hole - 1 >= 0 && board[hole - 1] === 'T') {
      board[hole] = 'T'; board[hole - 1] = '_';
      out.push({ from: hole - 1, to: hole, jump: false, piece: 'T' });
    } else if (piece === 'F' && hole + 1 < board.length && board[hole + 1] === 'F') {
      board[hole] = 'F'; board[hole + 1] = '_';
      out.push({ from: hole + 1, to: hole, jump: false, piece: 'F' });
    } else {
      break;
    }
  }
  return out;
}

export function cloneState<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}
