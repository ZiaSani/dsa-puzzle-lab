import { ChevronLeft, ChevronRight, Gauge, Pause, Play, RotateCcw, SkipForward, Square } from 'lucide-react';
import type { Playback, PlaybackSpeed } from '../../hooks/usePlayback';
import { cn } from '../ui';

const SPEEDS: PlaybackSpeed[] = [0.5, 1, 2, 4, 8, 16];

type Props = {
  playback: Playback;
  hasOutput: boolean;
  totalSteps: number;
  sampled: boolean;
  onSolve: () => void;
  onResetRun: () => void;
};

function primaryMeta(playback: Playback, hasOutput: boolean) {
  if (!hasOutput) return { label: 'Solve', icon: Play, action: 'solve' as const };
  if (playback.playing) return { label: 'Pause', icon: Pause, action: 'toggle' as const };
  if (playback.finished) return { label: 'Solve again', icon: RotateCcw, action: 'solve' as const };
  if (playback.started) return { label: 'Resume', icon: Play, action: 'toggle' as const };
  return { label: 'Solve & run', icon: Play, action: 'toggle' as const };
}

function stateLine(playback: Playback, hasOutput: boolean): string {
  if (!hasOutput) return 'Ready — press Solve to compute the answer and record the trace.';
  if (playback.playing) return 'Running the trace…';
  if (playback.finished) return 'Finished — the final frame holds the answer.';
  if (playback.started) return 'Paused — inspect this frame or resume.';
  return 'Trace ready.';
}

export function ExecutionControls({ playback, hasOutput, totalSteps, sampled, onSolve, onResetRun }: Props) {
  const primary = primaryMeta(playback, hasOutput);
  const PrimaryIcon = primary.icon;
  const last = Math.max(0, playback.frameCount - 1);
  const onPrimary = () => {
    if (primary.action === 'solve') onSolve();
    else playback.play();
  };

  return (
    <section className="card p-4 sm:p-5" aria-labelledby="controls-heading">
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-mist-300">
            <Gauge size={12} />
          </span>
          <h2 id="controls-heading" className="font-display text-sm font-semibold tracking-tight text-mist-100">
            Execution
          </h2>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-wider text-mist-500" aria-live="polite">
          {hasOutput ? `frame ${playback.frameIndex + 1} / ${playback.frameCount}` : 'no trace yet'}
        </span>
      </div>

      <button type="button" onClick={onPrimary} className="btn-primary w-full !py-3 !text-[14px]">
        <PrimaryIcon size={16} strokeWidth={2.4} />
        {primary.label}
      </button>

      <div className="mt-2.5 grid grid-cols-4 gap-2">
        <button type="button" onClick={playback.prev} disabled={!hasOutput || playback.frameIndex <= 0} className="btn-secondary !px-2 !py-2 !text-[12px]" aria-label="Previous frame" title="Previous frame (←)">
          <ChevronLeft size={15} />
          <span className="hidden sm:inline">Prev</span>
        </button>
        <button type="button" onClick={playback.next} disabled={!hasOutput || playback.frameIndex >= last} className="btn-secondary !px-2 !py-2 !text-[12px]" aria-label="Next frame" title="Next frame (→)">
          <span className="hidden sm:inline">Next</span>
          <ChevronRight size={15} />
        </button>
        <button type="button" onClick={playback.skipToEnd} disabled={!hasOutput || playback.finished} className="btn-secondary !px-2 !py-2 !text-[12px]" aria-label="Skip to final frame" title="Skip to the final frame">
          <SkipForward size={14} />
          <span className="hidden sm:inline">End</span>
        </button>
        <button type="button" onClick={onResetRun} disabled={!hasOutput} className="btn-secondary !px-2 !py-2 !text-[12px]" aria-label="Reset the run" title="Clear the trace and reset playback">
          <RotateCcw size={14} />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>

      <div className="mt-4">
        <label htmlFor="frame-scrubber" className="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-mist-500">
          <span>Timeline</span>
          <span>{hasOutput ? `${Math.round(((playback.frameIndex + 1) / Math.max(1, playback.frameCount)) * 100)}%` : '—'}</span>
        </label>
        <input
          id="frame-scrubber"
          type="range"
          min={0}
          max={last}
          step={1}
          value={Math.min(playback.frameIndex, last)}
          disabled={!hasOutput || playback.frameCount <= 1}
          onChange={(e) => playback.goTo(Number(e.target.value))}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/[0.08] accent-acid-300 disabled:cursor-not-allowed disabled:opacity-40"
          aria-valuetext={hasOutput ? `Frame ${playback.frameIndex + 1} of ${playback.frameCount}` : 'No trace'}
        />
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-mist-500">
          <span>Playback speed</span>
          <span className="text-mist-400">{playback.speed}×</span>
        </div>
        <div className="grid grid-cols-6 gap-1 rounded-xl border border-white/[0.07] bg-ink-950/60 p-1" role="group" aria-label="Playback speed">
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => playback.setSpeed(s)}
              aria-pressed={playback.speed === s}
              className={cn(
                'rounded-lg px-1 py-1.5 font-mono text-[10px] transition',
                playback.speed === s ? 'bg-acid-300 font-semibold text-ink-950' : 'text-mist-400 hover:bg-white/[0.06] hover:text-mist-100',
              )}
            >
              {s}×
            </button>
          ))}
        </div>
      </div>

      <p className="mt-3.5 flex items-start gap-2 text-[11px] leading-relaxed text-mist-400">
        <Square size={8} className={cn('mt-1.5 flex-none fill-current', playback.playing ? 'animate-pulse text-acid-300' : playback.finished ? 'text-acid-300' : 'text-mist-600')} />
        <span>
          {stateLine(playback, hasOutput)}
          {hasOutput && (
            <>
              {' '}
              <span className="font-mono text-[10px] text-mist-500">
                {totalSteps.toLocaleString('en-US')} algorithm step{totalSteps === 1 ? '' : 's'}
                {sampled ? ' · trace sampled for speed' : ' · every step recorded'}
              </span>
            </>
          )}
        </span>
      </p>
      <p className="mt-1.5 font-mono text-[10px] text-mist-600">
        Keys: <span className="text-mist-400">Space</span> play/pause · <span className="text-mist-400">← →</span> step
      </p>
    </section>
  );
}

/** Compact transport shown directly under the visualization on narrow layouts. */
export function CompactTransport({ playback, hasOutput, onSolve, onResetRun }: { playback: Playback; hasOutput: boolean; onSolve: () => void; onResetRun: () => void }) {
  const primary = primaryMeta(playback, hasOutput);
  const PrimaryIcon = primary.icon;
  const last = Math.max(0, playback.frameCount - 1);
  const onPrimary = () => {
    if (primary.action === 'solve') onSolve();
    else playback.play();
  };
  return (
    <div className="flex items-center gap-2 xl:hidden">
      <button type="button" onClick={playback.prev} disabled={!hasOutput || playback.frameIndex <= 0} className="icon-btn flex-none" aria-label="Previous frame">
        <ChevronLeft size={16} />
      </button>
      <button type="button" onClick={onPrimary} className="btn-primary min-w-0 flex-1 !px-4 !py-2.5 !text-[13px]">
        <PrimaryIcon size={15} strokeWidth={2.4} />
        <span className="truncate">{primary.label}</span>
      </button>
      <button type="button" onClick={playback.next} disabled={!hasOutput || playback.frameIndex >= last} className="icon-btn flex-none" aria-label="Next frame">
        <ChevronRight size={16} />
      </button>
      <button type="button" onClick={playback.skipToEnd} disabled={!hasOutput || playback.finished} className="icon-btn flex-none" aria-label="Skip to final frame">
        <SkipForward size={15} />
      </button>
      <button type="button" onClick={onResetRun} disabled={!hasOutput} className="icon-btn flex-none" aria-label="Reset run">
        <RotateCcw size={15} />
      </button>
    </div>
  );
}
