import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { PUZZLES } from '../engine/catalog';

type ProgressState = {
  solved: number[];
  recent: number[];
  lastVisited: number | null;
};

type ProgressContextValue = ProgressState & {
  markSolved: (id: number) => void;
  markExplored: (id: number) => void;
  resetProgress: () => void;
  isSolved: (id: number) => boolean;
};

const STORAGE_KEY = 'dsa-puzzle-lab:progress:v1';
const EMPTY: ProgressState = { solved: [], recent: [], lastVisited: null };
/** Every id that exists in the lab (1–30 assignment set + 50–90 book set). */
const VALID_IDS = new Set(PUZZLES.map((p) => p.id));

function load(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    const clean = (v: unknown): number[] =>
      Array.isArray(v) ? Array.from(new Set(v.filter((n): n is number => typeof n === 'number' && VALID_IDS.has(n)))) : [];
    return {
      solved: clean(parsed.solved),
      recent: clean(parsed.recent).slice(0, 6),
      lastVisited: typeof parsed.lastVisited === 'number' && VALID_IDS.has(parsed.lastVisited) ? parsed.lastVisited : null,
    };
  } catch {
    return EMPTY;
  }
}

function persist(state: ProgressState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage can be unavailable (private mode / quota) — progress then lives for the session only */
  }
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(() => load());

  useEffect(() => {
    persist(state);
  }, [state]);

  const markSolved = useCallback((id: number) => {
    setState((s) => (s.solved.includes(id) ? s : { ...s, solved: [...s.solved, id].sort((a, b) => a - b) }));
  }, []);

  const markExplored = useCallback((id: number) => {
    setState((s) => ({
      ...s,
      recent: [id, ...s.recent.filter((r) => r !== id)].slice(0, 6),
      lastVisited: id,
    }));
  }, []);

  const resetProgress = useCallback(() => setState(EMPTY), []);

  const value = useMemo<ProgressContextValue>(
    () => ({ ...state, markSolved, markExplored, resetProgress, isSolved: (id) => state.solved.includes(id) }),
    [state, markSolved, markExplored, resetProgress],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
