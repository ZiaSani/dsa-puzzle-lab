/**
 * Core engine contracts.
 *
 * Every puzzle in the lab is a pure function: draft -> parse -> solve.
 * `solve` accepts validated input and returns the final answer together with
 * an ordered execution trace (frames). Visualizers only read the trace; they
 * never re-implement the algorithm.
 */

export type Frame<S = any> = {
  /** Zero-based algorithm action index at which this frame was recorded. */
  step: number;
  /** Short label for the caption bar, e.g. "Relax edge (1, 0) → 0011". */
  title: string;
  /** Optional one-sentence explanation of what just happened. */
  detail?: string;
  /** Complete snapshot of the algorithm state after this action. */
  state: S;
  /** Frames marked important are never dropped when a long trace is sampled. */
  important?: boolean;
};

export type Metric = {
  label: string;
  value: string | number;
  hint?: string;
};

export type Check = {
  label: string;
  value: string;
  ok: boolean;
};

export type SolveOutput<S = any> = {
  /** Execution trace consumed by playback + visualizer. */
  frames: Frame<S>[];
  /** Number of algorithm actions actually executed (before trace sampling). */
  totalSteps: number;
  /** True when frames were decimated to keep long traces interactive. */
  sampled: boolean;
  /** One-line headline answer shown in the results panel. */
  answer: string;
  /** Small status label above the answer, e.g. "Optimal time". */
  answerLabel?: string;
  /** Short explanation of the final answer. */
  summary: string;
  /**
   * Verification checks, e.g. { label: 'Verified digit count', value: '1578', ok: true }.
   * These correspond to the checks the original Java performs.
   */
  checks?: Check[];
  metrics: Metric[];
  /** "Why this is correct" explanation bullets shown after completion. */
  explanation: string[];
  /**
   * Exact stdout the original Java method produces for these inputs
   * (starting after the "Puzzle N: Title" header line, up to the next prompt).
   * For default inputs this matches reference/original-output.txt byte-for-byte.
   */
  javaOutput: string;
};

/** Thrown by parse()/solve() for invalid user input. Message is user-facing. */
export class InputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InputError';
  }
}

export type Preset<D> = { label: string; draft: D };

export type PuzzleLogic<D, P = D> = {
  /** Draft values exactly matching the original Java program's hardcoded data. */
  defaultDraft: D;
  /**
   * Optional preset scenarios (all valid). The Input panel's "Example" button
   * cycles through presets; when omitted it restores the default Java input.
   */
  presets?: Preset<D>[];
  /** Validate + coerce a raw draft. Throw InputError with a helpful message. */
  parse: (draft: D) => P;
  /** Pure algorithm implementation + trace builder. */
  solve: (input: P) => SolveOutput;
};

export { TraceCollector } from './trace';

export const fmt = {
  /** Java Arrays.toString(int[]) / List<Integer> - "[1, 2, 3]" */
  intArray(values: number[]): string {
    return '[' + values.join(', ') + ']';
  },
  /** Java Arrays.toString(char[]) - "[W, R, W]" */
  charArray(values: string[]): string {
    return '[' + values.join(', ') + ']';
  },
  /** Java format("%4d") */
  pad(value: string | number, width: number, ch = ' '): string {
    return String(value).padStart(width, ch);
  },
  /** Java-like integer division (truncates toward zero). */
  idiv(a: number, b: number): number {
    return Math.trunc(a / b);
  },
};
