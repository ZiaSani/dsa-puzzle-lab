import { TraceCollector, type Check, type Metric, type SolveOutput } from '../types';
import type { ViewSpec } from '../bookView';

/**
 * Small helpers shared by the 41 Algorithmic Puzzles (book #50–#90) engine modules.
 * The trace itself is still produced by the same bounded TraceCollector as the
 * assignment set, so long book traces are decimated in exactly the same way.
 */
export class BookTrace {
  private readonly tr = new TraceCollector();

  push(title: string, state: ViewSpec, detail?: string, important = false): void {
    this.tr.push(title, state, { detail, important });
  }

  finish() {
    return this.tr.finish();
  }
}

export type BookResult = {
  answer: string;
  answerLabel: string;
  summary: string;
  checks?: Check[];
  metrics: Metric[];
  explanation: string[];
  javaOutput: string;
};

export function bookResult(trace: BookTrace, result: BookResult): SolveOutput {
  return { ...trace.finish(), ...result };
}

export function check(label: string, value: string | number | boolean, ok: boolean): Check {
  return { label, value: String(value), ok };
}
