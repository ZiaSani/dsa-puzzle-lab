import type { Frame } from './types';

/**
 * Bounded trace recorder.
 *
 * Short traces are stored frame-for-frame. Very long algorithmic searches
 * (e.g. the 112,810-call magic-square backtracker) would produce hundreds of
 * thousands of snapshots; to keep the UI responsive the collector drops every
 * other non-essential buffered frame whenever the buffer grows past its cap.
 * Important frames (solutions, final state) and the opening frames are kept.
 *
 * `totalSteps` always reflects the real number of actions executed.
 */
export class TraceCollector {
  private frames: Frame[] = [];
  private count = 0;
  private readonly limit: number;
  private readonly keepHead: number;
  private readonly trigger: number;

  constructor(limit = 220, keepHead = 10) {
    this.limit = limit;
    this.keepHead = keepHead;
    this.trigger = Math.floor(limit * 1.7);
  }

  /** Record an action. Returns the step index assigned to this frame. */
  push(title: string, state: any, opts?: { detail?: string; important?: boolean }): number {
    const step = this.count++;
    this.frames.push({
      step,
      title,
      detail: opts?.detail,
      state,
      important: opts?.important,
    });
    if (this.frames.length > this.trigger) this.decimate();
    return step;
  }

  private decimate(): void {
    const head = this.frames.slice(0, this.keepHead);
    const rest = this.frames.slice(this.keepHead);
    const kept: Frame[] = [];
    for (let i = 0; i < rest.length; i++) {
      const f = rest[i];
      const isLast = i === rest.length - 1;
      if (isLast || f.important || i % 2 === 0) kept.push(f);
    }
    this.frames = [...head, ...kept];
  }

  finish(): { frames: Frame[]; totalSteps: number; sampled: boolean } {
    while (this.frames.length > this.limit) this.decimate();
    return {
      frames: this.frames,
      totalSteps: this.count,
      sampled: this.frames.length < this.count,
    };
  }
}
