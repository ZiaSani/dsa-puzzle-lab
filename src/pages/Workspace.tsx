import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CircleAlert,
  Code2,
  Lock,
  Play,
  Route,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { PUZZLES, PUZZLE_BY_ID, type PuzzleMeta } from '../engine/catalog';
import { CATEGORY_MAP } from '../engine/categories';
import { InputError, type SolveOutput } from '../engine/types';
import { usePlayback } from '../hooks/usePlayback';
import { useProgress } from '../context/ProgressContext';
import { CategoryPill, DifficultyPill, EmptyState, ProgressBar, cn } from '../components/ui';
import { InputPanel } from '../components/workspace/InputPanel';
import { CompactTransport, ExecutionControls } from '../components/workspace/ExecutionControls';
import { ResultsPanel } from '../components/workspace/ResultsPanel';
import { ProblemOverview } from '../components/workspace/ProblemOverview';
import { LearningPanel } from '../components/workspace/LearningPanel';
import { JavaSourcePanel } from '../components/workspace/JavaSourcePanel';

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

type Tab = 'solve' | 'learn' | 'java';

function PuzzleSidebar({ activeId, solvedIds }: { activeId: number; solvedIds: number[] }) {
  return (
    <nav aria-label="All puzzles" className="card p-2.5">
      <div className="px-2 pb-2.5 pt-1.5">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-mist-500">Puzzle library</span>
          <span className="font-mono text-[10px] text-mist-400">{solvedIds.length}/{PUZZLES.length}</span>
        </div>
        <ProgressBar value={solvedIds.length} max={PUZZLES.length} />
      </div>
      <ul className="space-y-0.5">
        {PUZZLES.map((p) => {
          const active = p.id === activeId;
          const solved = solvedIds.includes(p.id);
          return (
            <li key={p.id}>
              <Link
                to={`/puzzle/${p.id}`}
                aria-current={active ? 'page' : undefined}
                title={`${p.id}. ${p.title}`}
                className={cn(
                  'group flex items-center gap-2.5 rounded-xl px-2 py-1.5 transition',
                  active ? 'bg-acid-300/[0.09] text-mist-50' : 'text-mist-400 hover:bg-white/[0.04] hover:text-mist-100',
                )}
              >
                <span
                  className={cn(
                    'flex h-6 w-6 flex-none items-center justify-center rounded-lg font-mono text-[10px] font-semibold transition',
                    active ? 'bg-acid-300 text-ink-950' : solved ? 'bg-acid-300/10 text-acid-200' : 'border border-white/[0.06] bg-white/[0.02] text-mist-500 group-hover:text-mist-300',
                  )}
                >
                  {String(p.id).padStart(2, '0')}
                </span>
                <span className="min-w-0 flex-1 truncate text-[12px] leading-tight">{p.title}</span>
                {active && <span className="h-1.5 w-1.5 flex-none rounded-full bg-acid-300" aria-hidden />}
                {!active && solved && <Check size={12} className="flex-none text-acid-300/80" aria-label="Solved" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function PuzzleStrip({ activeId, solvedIds }: { activeId: number; solvedIds: number[] }) {
  return (
    <nav aria-label="Jump to puzzle" className="mb-4 xl:hidden">
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {PUZZLES.map((p) => {
          const active = p.id === activeId;
          const solved = solvedIds.includes(p.id);
          return (
            <Link
              key={p.id}
              to={`/puzzle/${p.id}`}
              aria-label={`Puzzle ${p.id}: ${p.title}`}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex h-8 min-w-8 flex-none items-center justify-center gap-1 rounded-lg border px-2 font-mono text-[11px] transition',
                active
                  ? 'border-acid-300 bg-acid-300 text-ink-950'
                  : solved
                    ? 'border-acid-300/20 bg-acid-300/[0.06] text-acid-200'
                    : 'border-white/[0.07] bg-white/[0.025] text-mist-400 hover:border-white/20 hover:text-mist-100',
              )}
            >
              {p.id}
              {solved && !active && <Check size={9} strokeWidth={3} />}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function WorkspaceInner({ meta }: { meta: PuzzleMeta }) {
  const [draft, setDraft] = useState<any>(() => clone(meta.logic.defaultDraft));
  const [output, setOutput] = useState<SolveOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('solve');
  const [autoRun, setAutoRun] = useState(false);

  const { markSolved, markExplored, isSolved, solved } = useProgress();
  const solvedHere = isSolved(meta.id);

  const frameCount = output?.frames.length ?? 0;
  const handleFinished = useCallback(() => {
    markSolved(meta.id);
  }, [markSolved, meta.id]);
  const playback = usePlayback(output, frameCount, handleFinished);

  useEffect(() => {
    markExplored(meta.id);
  }, [markExplored, meta.id]);

  // Start playing as soon as a freshly solved trace has been reset by usePlayback.
  const play = playback.play;
  useEffect(() => {
    if (!output || !autoRun) return;
    setAutoRun(false);
    play();
  }, [output, autoRun, play]);

  const handleSolve = useCallback(() => {
    try {
      const input = meta.logic.parse(clone(draft));
      const out = meta.logic.solve(input);
      setError(null);
      setOutput(out);
      setAutoRun(true);
    } catch (e) {
      if (e instanceof InputError) setError(e.message);
      else {
        console.error(e);
        setError(e instanceof Error ? e.message : 'Could not solve with these inputs.');
      }
      setOutput(null);
      setAutoRun(false);
    }
  }, [draft, meta.logic]);

  const handleDraftChange = (next: any) => {
    setDraft(next);
    setOutput(null);
    setAutoRun(false);
    setError(null);
  };

  const handleResetInput = () => {
    setDraft(clone(meta.logic.defaultDraft));
    setOutput(null);
    setAutoRun(false);
    setError(null);
  };

  const handleResetRun = () => {
    setOutput(null);
    setAutoRun(false);
    setError(null);
    playback.reset();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'A' || target?.isContentEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (!output || playback.finished) handleSolve();
        else if (playback.playing) playback.pause();
        else play();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        playback.next();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        playback.prev();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const frame = output ? output.frames[Math.min(playback.frameIndex, output.frames.length - 1)] : null;
  const Viz = meta.visualizer;
  const unlocked = Boolean(output && playback.finished);
  const cat = CATEGORY_MAP[meta.category];

  const tabs: { id: Tab; label: string; icon: typeof Play }[] = [
    { id: 'solve', label: 'Solve', icon: Workflow },
    { id: 'learn', label: 'Learn', icon: BookOpen },
    { id: 'java', label: 'Java source', icon: Code2 },
  ];

  return (
    <div className="container-page pb-16 pt-5 sm:pt-6">
      <PuzzleStrip activeId={meta.id} solvedIds={solved} />

      <div className="grid gap-5 xl:grid-cols-[240px_minmax(0,1fr)_372px] xl:items-start xl:gap-6">
        {/* Left: puzzle library */}
        <aside className="hidden xl:sticky xl:top-20 xl:block xl:max-h-[calc(100vh-6rem)] xl:overflow-y-auto xl:pb-4 xl:pr-1">
          <PuzzleSidebar activeId={meta.id} solvedIds={solved} />
        </aside>

        {/* Center: problem + visualization */}
        <main className="min-w-0 space-y-4">
          <header className="px-1">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Link to="/puzzles" className="inline-flex items-center gap-1 text-[12px] text-mist-400 transition hover:text-acid-200">
                <ArrowLeft size={13} />
                All puzzles
              </Link>
              <span className="text-mist-700">/</span>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-mist-500">
                Puzzle {String(meta.id).padStart(2, '0')} of {PUZZLES.length}
              </span>
            </div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <CategoryPill category={meta.category} />
              <DifficultyPill difficulty={meta.difficulty} />
              {meta.fixedInput && (
                <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.025] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-mist-400">
                  <Lock size={9} />
                  Fixed Java input
                </span>
              )}
              {solvedHere && (
                <span className="inline-flex items-center gap-1 rounded-full bg-acid-300/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-acid-200">
                  <Check size={10} strokeWidth={3} />
                  Solved
                </span>
              )}
            </div>
            <h1 className="font-display text-[30px] font-semibold leading-[1.08] tracking-tight text-mist-50 sm:text-[38px]">{meta.title}</h1>
            <p className="mt-2.5 max-w-2xl text-[14px] leading-relaxed text-mist-400 sm:text-[15px]">{meta.tagline}</p>
          </header>

          <div role="tablist" aria-label="Workspace sections" className="inline-flex rounded-full border border-white/[0.07] bg-white/[0.02] p-1">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                id={`tab-${id}`}
                aria-selected={tab === id}
                aria-controls={`panel-${id}`}
                onClick={() => setTab(id)}
                className={cn('tab-btn !px-3.5 !py-1.5 !text-[12.5px] sm:!px-4', tab === id && 'tab-btn-active')}
              >
                <Icon size={13} />
                {label}
              </button>
            ))}
          </div>

          {tab === 'solve' && (
            <div id="panel-solve" role="tabpanel" aria-labelledby="tab-solve" className="space-y-4">
              <ProblemOverview meta={meta} />

              <section className="card overflow-hidden" aria-labelledby="viz-heading">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] px-4 py-3.5 sm:px-5">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-mist-300">
                      <Sparkles size={12} />
                    </span>
                    <h2 id="viz-heading" className="font-display text-sm font-semibold tracking-tight text-mist-100">
                      Algorithm visualization
                    </h2>
                    <span className="hidden font-mono text-[10px] uppercase tracking-wider text-mist-500 sm:inline">· {cat.short}</span>
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-mist-500" aria-live="polite">
                    {output ? `Frame ${playback.frameIndex + 1} / ${output.frames.length}` : 'Awaiting a run'}
                  </span>
                </div>

                {output && (
                  <div className="h-[3px] w-full bg-white/[0.04]">
                    <div
                      className="h-full rounded-r-full bg-gradient-to-r from-acid-400 to-acid-200 transition-[width] duration-200 ease-out"
                      style={{ width: `${((playback.frameIndex + 1) / Math.max(1, output.frames.length)) * 100}%` }}
                    />
                  </div>
                )}

                {error && (
                  <div role="alert" className="mx-4 mt-4 flex items-start gap-2.5 rounded-xl border border-amber-300/25 bg-amber-300/[0.07] px-3.5 py-3 text-[12.5px] leading-relaxed text-amber-100 sm:mx-5">
                    <CircleAlert size={14} className="mt-0.5 flex-none text-amber-200" />
                    <div>
                      <div className="font-medium">Those inputs could not be solved</div>
                      <div className="mt-0.5 text-amber-100/85">{error}</div>
                    </div>
                  </div>
                )}

                <div className="p-4 sm:p-5">
                  {output && frame ? (
                    <>
                      <div className="mb-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 font-mono text-[11px] text-mist-200">
                            <span className="flex h-5 items-center rounded-md bg-acid-300/15 px-1.5 text-[10px] font-semibold text-acid-200">
                              {String(frame.step + 1).padStart(2, '0')}
                            </span>
                            <span>{frame.title}</span>
                          </div>
                          <span className="font-mono text-[10px] text-mist-600">
                            step {frame.step + 1} / {output.totalSteps}
                          </span>
                        </div>
                        {frame.detail && <p className="mt-1.5 text-[12px] leading-relaxed text-mist-400">{frame.detail}</p>}
                      </div>

                      <motion.div
                        key={`${meta.id}-${playback.frameIndex}`}
                        initial={{ opacity: 0.5, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.18, ease: 'easeOut' }}
                      >
                        <Viz state={frame.state} frame={frame} />
                      </motion.div>

                      {output.sampled && (
                        <p className="mt-4 rounded-xl border border-white/[0.05] bg-white/[0.015] px-3 py-2 text-[11px] leading-relaxed text-mist-500">
                          Long trace: the algorithm executed <span className="font-mono text-mist-300">{output.totalSteps.toLocaleString('en-US')}</span> steps; playback
                          shows <span className="font-mono text-mist-300">{output.frames.length}</span> sampled frames (key steps and the final frame are always kept).
                        </p>
                      )}
                    </>
                  ) : (
                    <div className="relative overflow-hidden rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.012] px-5 py-10 text-center sm:py-12">
                      <div aria-hidden className="dot-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
                      <div className="relative mx-auto max-w-md">
                        <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-acid-300/20 bg-acid-300/[0.07] text-acid-200">
                          <Route size={20} />
                        </span>
                        <h3 className="font-display text-lg font-semibold tracking-tight text-mist-100">The trace will play here</h3>
                        <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-mist-400">
                          {error
                            ? 'Fix the highlighted input and press Solve again.'
                            : meta.fixedInput
                              ? 'This puzzle uses the fixed data from the Java program. Press Solve to run the algorithm and step through every state.'
                              : 'Set the inputs in the panel, press Solve, and watch the algorithm’s real state at every frame.'}
                        </p>
                        {!error && (
                          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[11px] text-mist-500">
                            <span className="rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-1">1 · Set inputs</span>
                            <span className="text-mist-700">→</span>
                            <span className="rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-1">2 · Solve</span>
                            <span className="text-mist-700">→</span>
                            <span className="rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-1">3 · Read the results</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="mt-4">
                    <CompactTransport playback={playback} hasOutput={Boolean(output)} onSolve={handleSolve} onResetRun={handleResetRun} />
                  </div>
                </div>
              </section>
            </div>
          )}

          {tab === 'learn' && (
            <div id="panel-learn" role="tabpanel" aria-labelledby="tab-learn">
              <LearningPanel meta={meta} />
            </div>
          )}

          {tab === 'java' && (
            <div id="panel-java" role="tabpanel" aria-labelledby="tab-java">
              <JavaSourcePanel meta={meta} />
            </div>
          )}
        </main>

        {/* Right: inputs, execution, results */}
        <aside className="space-y-4 xl:sticky xl:top-20 xl:max-h-[calc(100vh-6rem)] xl:overflow-y-auto xl:pb-4 xl:pr-1" aria-label="Controls and results">
          <InputPanel meta={meta} draft={draft} error={error} onChange={handleDraftChange} onReset={handleResetInput} />
          <ExecutionControls
            playback={playback}
            hasOutput={Boolean(output)}
            totalSteps={output?.totalSteps ?? 0}
            sampled={Boolean(output?.sampled)}
            onSolve={handleSolve}
            onResetRun={handleResetRun}
          />
          <ResultsPanel output={output} unlocked={unlocked} onSkipToEnd={playback.skipToEnd} />
        </aside>
      </div>
    </div>
  );
}

export default function Workspace() {
  const { id } = useParams();
  const puzzleId = Number(id);
  const meta = Number.isInteger(puzzleId) ? PUZZLE_BY_ID[puzzleId] : undefined;

  if (!meta) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Puzzle not found"
          body={`There is no puzzle numbered “${id}”. The lab contains the 30 assignment puzzles (1–30) and the 41 book puzzles (50–90).`}
          action={
            <Link to="/puzzles" className="btn-primary">
              Browse all puzzles
            </Link>
          }
        />
      </div>
    );
  }

  return <WorkspaceInner key={meta.id} meta={meta} />;
}
