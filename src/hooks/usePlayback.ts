import { useEffect, useRef, useState } from 'react';

export type PlaybackSpeed = 0.5 | 1 | 2 | 4 | 8 | 16;

export type Playback = {
  frameIndex: number;
  frameCount: number;
  playing: boolean;
  started: boolean;
  finished: boolean;
  speed: PlaybackSpeed;
  setSpeed: (speed: PlaybackSpeed) => void;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  reset: () => void;
  skipToEnd: () => void;
  goTo: (index: number) => void;
};

/**
 * Drives frame playback for one SolveOutput.
 * Frames are ordered algorithm snapshots; the last frame always represents the final answer.
 */
export function usePlayback(output: unknown, frameCount: number, onFinished?: () => void): Playback {
  const [frameIndex, setFrameIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const finishedNotified = useRef(false);
  const onFinishedRef = useRef(onFinished);
  onFinishedRef.current = onFinished;

  const last = Math.max(0, frameCount - 1);
  const finished = frameCount > 0 && frameIndex >= last && started;

  // New output (new puzzle, new inputs) → back to the initial state, paused.
  useEffect(() => {
    setFrameIndex(0);
    setPlaying(false);
    setStarted(false);
    finishedNotified.current = false;
  }, [output]);

  useEffect(() => {
    if (!playing) return;
    if (frameIndex >= last) {
      setPlaying(false);
      return;
    }
    const delay = Math.max(45, Math.round(620 / speed));
    const timer = window.setTimeout(() => {
      setFrameIndex((i) => Math.min(last, i + 1));
    }, delay);
    return () => window.clearTimeout(timer);
  }, [playing, frameIndex, last, speed]);

  useEffect(() => {
    if (!finished || finishedNotified.current) return;
    finishedNotified.current = true;
    onFinishedRef.current?.();
  }, [finished]);

  const play = () => {
    if (frameCount <= 0) return;
    setStarted(true);
    if (frameIndex >= last) {
      // Replay from the beginning when the trace already finished.
      finishedNotified.current = false;
      setFrameIndex(0);
    }
    setPlaying(true);
  };

  const pause = () => setPlaying(false);

  const toggle = () => {
    if (playing) pause();
    else play();
  };

  const next = () => {
    if (frameCount <= 0) return;
    setStarted(true);
    setPlaying(false);
    setFrameIndex((i) => Math.min(last, i + 1));
  };

  const prev = () => {
    if (frameCount <= 0) return;
    setStarted(true);
    setPlaying(false);
    setFrameIndex((i) => Math.max(0, i - 1));
  };

  const reset = () => {
    setPlaying(false);
    setStarted(false);
    finishedNotified.current = false;
    setFrameIndex(0);
  };

  const skipToEnd = () => {
    if (frameCount <= 0) return;
    setStarted(true);
    setPlaying(false);
    setFrameIndex(last);
  };

  const goTo = (index: number) => {
    if (frameCount <= 0) return;
    setPlaying(false);
    setStarted(true);
    setFrameIndex(Math.max(0, Math.min(last, index)));
  };

  return {
    frameIndex: Math.min(frameIndex, last),
    frameCount,
    playing,
    started,
    finished,
    speed,
    setSpeed,
    play,
    pause,
    toggle,
    next,
    prev,
    reset,
    skipToEnd,
    goTo,
  };
}
