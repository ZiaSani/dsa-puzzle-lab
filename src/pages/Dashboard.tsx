import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  CheckCircle2,
  GitBranch,
  Grid3x3,
  Network,
  Pause,
  Play,
  RotateCcw,
  Search,
  Sigma,
  SlidersHorizontal,
  Sparkles,
  Table2,
  TrendingUp,
} from 'lucide-react';
import { PUZZLES, PUZZLE_BY_ID } from '../engine/catalog';
import { CATEGORIES, CATEGORY_MAP, type CategoryId } from '../engine/categories';
import { p01 } from '../engine/puzzles/p01';
import { useProgress } from '../context/ProgressContext';
import { CategoryPill, DifficultyPill, ProgressBar, SectionHeading, cn } from '../components/ui';

const CATEGORY_ICON: Record<CategoryId, typeof Network> = {
  graph: Network,
  dp: Table2,
  backtracking: GitBranch,
  greedy: TrendingUp,
  math: Sigma,
  matrix: Grid3x3,
  searching: Search,
};

const HERO_BITS = [
  { bit: 8, short: 'F', name: 'Farmer' },
  { bit: 4, short: 'W', name: 'Wolf' },
  { bit: 2, short: 'G', name: 'Goat' },
  { bit: 1, short: 'C', name: 'Cabbage' },
];

/** Real trace of Puzzle 1 running in the browser — the same engine the workspace uses. */
function HeroPreview() {
  const trace = useMemo(() => p01.solve(p01.parse({} as never)), []);
  const frames = trace.frames;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % frames.length), 1500);
    return () => window.clearInterval(timer);
  }, [paused, frames.length]);

  const frame = frames[index % frames.length];
  const state: any = frame.state;
  const current = state.current ?? 0;
  const queue: number[] = state.queue ?? [];
  const bits = (s: number) => (s & 15).toString(2).padStart(4, '0');

  return (
    <div className="relative">
      <div aria-hidden className="absolute -inset-6 -z-10 rounded-[36px] bg-acid-300/[0.07] blur-3xl" />
      <div className="card overflow-hidden border-white/[0.09] !rounded-[28px] !bg-ink-850/95">
        <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-acid-300 text-ink-950">
              <Sparkles size={12} />
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-mist-300">Puzzle 01 · live trace</span>
          </div>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Resume the preview trace' : 'Pause the preview trace'}
            className="icon-btn !h-7 !w-7"
          >
            {paused ? <Play size={12} /> : <Pause size={12} />}
          </button>
        </div>

        <div className="px-5 py-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <div className="font-display text-[17px] font-semibold tracking-tight text-mist-50">A Wolf, a Goat, and a Cabbage</div>
              <div className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-mist-500">BFS over 4-bit river states</div>
            </div>
            <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] text-acid-200">{bits(current)}</span>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-ink-950/60 p-3.5">
            <div className="mb-2.5 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.16em] text-mist-500">
              <span>Left bank</span>
              <span className="text-mist-600">boat ⇄</span>
              <span>Right bank</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              {HERO_BITS.map(({ bit, short, name }) => {
                const onRight = (current & bit) !== 0;
                return (
                  <div key={bit} className="flex flex-1 flex-col items-center gap-1.5">
                    <span
                      className={cn(
                        'flex h-11 w-full max-w-[52px] items-center justify-center rounded-xl border font-mono text-[12px] font-bold transition-all duration-500',
                        onRight ? 'border-acid-300/50 bg-acid-300/15 text-acid-100' : 'border-white/[0.07] bg-white/[0.025] text-mist-500',
                      )}
                      title={name}
                    >
                      {short}
                    </span>
                    <span className={cn('text-[9px] uppercase tracking-wider transition-colors', onRight ? 'text-acid-200/80' : 'text-mist-600')}>{onRight ? 'right' : 'left'}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-3.5 min-h-[44px] rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5">
            <div className="flex items-center gap-2 font-mono text-[11px] text-mist-200">
              <span className="flex h-5 items-center rounded-md bg-acid-300/15 px-1.5 text-[10px] font-semibold text-acid-200">{String(frame.step).padStart(2, '0')}</span>
              <span className="truncate">{frame.title}</span>
            </div>
            {frame.detail && <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-mist-400">{frame.detail}</p>}
          </div>

          <div className="mt-3.5 flex items-center justify-between gap-2 font-mono text-[10px] text-mist-500">
            <span>
              queue <span className="text-mist-200">{queue.length}</span> · visited <span className="text-mist-200">{state.visited?.length ?? 0}</span>/16
            </span>
            <span>
              frame {index + 1} / {frames.length}
            </span>
          </div>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
            <div className="h-full rounded-full bg-gradient-to-r from-acid-400 to-acid-200 transition-all duration-500 ease-out" style={{ width: `${((index + 1) / frames.length) * 100}%` }} />
          </div>
          <p className="mt-3 text-[10.5px] leading-relaxed text-mist-600">Real frames from the shared engine — the same code path that plays in the workspace.</p>
        </div>
      </div>
    </div>
  );
}

function MiniPuzzleCard({ id, tone = 'default' }: { id: number; tone?: 'default' | 'recent' }) {
  const p = PUZZLE_BY_ID[id];
  if (!p) return null;
  return (
    <Link
      to={`/puzzle/${p.id}`}
      className={cn(
        'group flex h-full flex-col rounded-2xl border p-4 transition-all duration-200',
        tone === 'recent'
          ? 'border-white/[0.07] bg-white/[0.025] hover:-translate-y-0.5 hover:border-acid-300/25 hover:bg-white/[0.04]'
          : 'border-white/[0.07] bg-ink-850/70 hover:-translate-y-0.5 hover:border-acid-300/25 hover:shadow-lift',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-mist-500">Puzzle {String(p.id).padStart(2, '0')}</span>
        <ArrowUpRight size={14} className="text-mist-600 transition group-hover:text-acid-300" />
      </div>
      <div className="mt-2 font-display text-[15px] font-semibold leading-snug tracking-tight text-mist-50 group-hover:text-acid-100">{p.title}</div>
      <div className="mt-1.5 line-clamp-2 text-[12px] leading-relaxed text-mist-400">{p.tagline}</div>
      <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
        <CategoryPill category={p.category} short />
        <DifficultyPill difficulty={p.difficulty} />
      </div>
    </Link>
  );
}

export default function Dashboard() {
  const { solved, recent, lastVisited, resetProgress } = useProgress();
  const total = PUZZLES.length;
  const remaining = total - solved.length;
  const pct = Math.round((solved.length / total) * 100);
  const exploredCategories = CATEGORIES.filter((c) => PUZZLES.some((p) => p.category === c.id && solved.includes(p.id))).length;

  const starterIds = [1, 2, 3, 6, 30, 26];
  const picks = (starterIds.filter((id) => !solved.includes(id)).slice(0, 3).length > 0
    ? starterIds.filter((id) => !solved.includes(id)).slice(0, 3)
    : starterIds.slice(0, 3)
  );

  const fadeUp = (delay = 0) => ({
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  });

  return (
    <div className="pb-10">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="dot-grid absolute inset-0 opacity-[0.35] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_20%,black,transparent)]" />
          <div className="absolute -right-32 top-0 h-[480px] w-[480px] rounded-full bg-acid-300/[0.06] blur-3xl" />
          <div className="absolute -left-40 top-40 h-[420px] w-[420px] rounded-full bg-emerald-400/[0.05] blur-3xl" />
        </div>
        <div className="container-page pb-10 pt-12 sm:pb-14 sm:pt-16 lg:pt-20">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-12">
            <motion.div {...fadeUp(0)}>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-acid-300/20 bg-acid-300/[0.06] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-acid-200">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-acid-300 opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-acid-300" />
                </span>
                DSA Assignment 03 · Interactive puzzle lab
              </div>
              <h1 className="font-display text-[40px] font-semibold leading-[0.98] tracking-[-0.03em] text-mist-50 sm:text-[56px] lg:text-[64px]">
                {total} Challenges.
                <br />
                <span className="text-acid-300">Real Algorithms.</span>
                <br />
                Interactive Solutions.
              </h1>
              <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-mist-400 sm:text-base">
                Thirty algorithmic puzzles from one Java assignment plus all forty-one challenges from <em>Algorithmic Puzzles</em>{' '}
                (Levitin &amp; Levitin, 2011), rebuilt as a hands-on lab. Change the inputs, run the real algorithm, step through
                every state it visits, and see exactly why the answer is right.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link to="/puzzles" className="btn-primary !px-6 !py-3 !text-[14px]">
                  Explore all {total} puzzles
                  <ArrowUpRight size={16} />
                </Link>
                <Link to={lastVisited ? `/puzzle/${lastVisited}` : '/puzzle/1'} className="btn-secondary !px-5 !py-3 !text-[14px]">
                  {lastVisited ? `Continue puzzle #${lastVisited}` : 'Start with Puzzle 01'}
                  <ArrowRight size={15} />
                </Link>
              </div>
              <dl className="mt-9 grid max-w-lg grid-cols-3 gap-4 border-t border-white/[0.07] pt-6">
                {[
                  [String(total), 'puzzles, live-traced'],
                  ['7', 'algorithm families'],
                  ['30/30', 'assignment stdout verified'],
                ].map(([value, label]) => (
                  <div key={label}>
                    <dt className="sr-only">{label}</dt>
                    <dd className="font-display text-2xl font-semibold tracking-tight text-mist-50">{value}</dd>
                    <dd className="mt-0.5 text-[11.5px] leading-snug text-mist-500">{label}</dd>
                  </div>
                ))}
              </dl>
            </motion.div>

            <motion.div {...fadeUp(0.12)}>
              <HeroPreview />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Progress */}
      <section className="container-page">
        <div className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="eyebrow mb-1.5">Your progress</div>
              <h2 className="font-display text-xl font-semibold tracking-tight text-mist-50 sm:text-2xl">
                {solved.length === 0 ? 'Your lab bench is ready.' : `${solved.length} of ${total} puzzles traced to the end.`}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-[11px] text-mist-500">
                <span className="text-acid-200">{pct}%</span> complete
              </span>
              {solved.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Reset all solved puzzles and recently explored history? This cannot be undone.')) resetProgress();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-mist-500 transition hover:bg-white/[0.05] hover:text-mist-200"
                  title="Clear saved progress in this browser"
                >
                  <RotateCcw size={11} />
                  Reset
                </button>
              )}
            </div>
          </div>
          <ProgressBar value={solved.length} max={total} className="mt-4 !h-2" />
          <div className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Completed', value: solved.length, tone: 'acid' as const },
              { label: 'Remaining', value: remaining, tone: 'default' as const },
              { label: 'Families touched', value: `${exploredCategories} / 7`, tone: 'default' as const },
              { label: 'Last visited', value: lastVisited ? `Puzzle ${String(lastVisited).padStart(2, '0')}` : '—', tone: 'default' as const },
            ].map((s) => (
              <div key={s.label} className={cn('rounded-2xl border px-4 py-3.5', s.tone === 'acid' ? 'border-acid-300/20 bg-acid-300/[0.05]' : 'border-white/[0.06] bg-white/[0.02]')}>
                <div className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-mist-500">{s.label}</div>
                <div className={cn('mt-1 font-display text-2xl font-semibold tracking-tight', s.tone === 'acid' ? 'text-acid-200' : 'text-mist-100')}>{s.value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container-page mt-14">
        <SectionHeading eyebrow="Browse by idea" title="Seven families of algorithms">
          <Link to="/puzzles" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-mist-300 transition hover:text-acid-200">
            Open the explorer
            <ArrowUpRight size={14} />
          </Link>
        </SectionHeading>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {CATEGORIES.map((c, i) => {
            const Icon = CATEGORY_ICON[c.id];
            const list = PUZZLES.filter((p) => p.category === c.id);
            const done = list.filter((p) => solved.includes(p.id)).length;
            return (
              <motion.div key={c.id} {...fadeUp(0.03 * i)}>
                <Link
                  to={`/puzzles?category=${c.id}`}
                  className="group flex h-full flex-col rounded-3xl border border-white/[0.07] bg-ink-850/80 p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-acid-300/25 hover:shadow-lift"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-acid-200 transition group-hover:border-acid-300/30 group-hover:bg-acid-300/[0.09]">
                      <Icon size={16} />
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-mist-500">
                      {list.length} puzzle{list.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-[17px] font-semibold tracking-tight text-mist-50 group-hover:text-acid-100">{c.name}</h3>
                  <p className="mt-1.5 flex-1 text-[12.5px] leading-relaxed text-mist-400">{c.blurb}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
                    <span className="font-mono text-[10px] text-mist-500">{done > 0 ? `${done} / ${list.length} solved` : 'Not started'}</span>
                    <ArrowUpRight size={14} className="text-mist-600 transition group-hover:text-acid-300" />
                  </div>
                </Link>
              </motion.div>
            );
          })}
          <motion.div {...fadeUp(0.24)}>
            <Link
              to="/puzzles"
              className="group flex h-full flex-col justify-between rounded-3xl border border-acid-300/25 bg-gradient-to-br from-acid-300/[0.16] via-acid-300/[0.06] to-transparent p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-acid-300/40"
            >
              <div>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-acid-300 text-ink-950">
                  <Sparkles size={16} />
                </span>
                <h3 className="mt-4 font-display text-[17px] font-semibold tracking-tight text-mist-50">All {total} puzzles</h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-mist-300">Search, filter and pick any challenge in the full explorer.</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-acid-200 transition group-hover:gap-2.5">
                Open explorer
                <ArrowRight size={14} />
              </span>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Recently explored + starter picks */}
      <section className="container-page mt-14">
        <div className="grid gap-10 xl:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Pick up where you left off" title="Recently explored" />
            {recent.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {recent.slice(0, 4).map((id) => (
                  <MiniPuzzleCard key={id} id={id} tone="recent" />
                ))}
              </div>
            ) : (
              <div className="card-soft flex flex-col items-start gap-3 p-5 sm:flex-row sm:items-center">
                <span className="flex h-10 w-10 flex-none items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.03] text-mist-400">
                  <BookOpenCheck size={17} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-medium text-mist-200">Nothing explored yet</p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-mist-500">Open any puzzle and it will be saved here, along with the last frame you reached.</p>
                </div>
                <Link to="/puzzle/1" className="btn-secondary flex-none !px-4 !py-2 !text-[12px]">
                  Open Puzzle 01
                  <ArrowRight size={13} />
                </Link>
              </div>
            )}
          </div>
          <div>
            <SectionHeading eyebrow="Curated entry points" title={solved.length > 0 ? 'Good places to start next' : 'Good places to start'} />
            <div className="grid gap-3 sm:grid-cols-3">
              {picks.map((id) => (
                <MiniPuzzleCard key={id} id={id} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="container-page mt-16">
        <SectionHeading eyebrow="How the lab works" title="Understand it by watching it run." />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              icon: SlidersHorizontal,
              step: '01',
              title: 'Set the inputs',
              body: 'Every puzzle shows its Java defaults. Edit numbers, grids or lists where the original logic can be generalised — or load a curated example.',
            },
            {
              icon: Play,
              step: '02',
              title: 'Solve and watch',
              body: 'Solve runs the real algorithm and records its state after every action. Play, pause, step, scrub the timeline or change the speed.',
            },
            {
              icon: CheckCircle2,
              step: '03',
              title: 'Read the evidence',
              body: 'Results unlock at the final frame: the answer, key intermediate numbers, the original Java stdout and the checks behind them.',
            },
            {
              icon: GitBranch,
              step: '04',
              title: 'Learn and compare',
              body: 'Learn mode explains the idea, the steps and common mistakes. The Java source tab shows the exact method this port was built from.',
            },
          ].map(({ icon: Icon, step, title, body }, i) => (
            <motion.div key={step} {...fadeUp(0.04 * i)} className="card-soft relative p-5">
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-acid-200">
                  <Icon size={16} />
                </span>
                <span className="font-display text-[26px] font-semibold leading-none tracking-tight text-white/[0.08]">{step}</span>
              </div>
              <h3 className="mt-4 font-display text-[16px] font-semibold tracking-tight text-mist-50">{title}</h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-mist-400">{body}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container-page mt-16">
        <div className="relative overflow-hidden rounded-[32px] border border-acid-300/20 bg-gradient-to-br from-acid-300/[0.14] via-ink-850 to-ink-850 p-7 sm:p-10">
          <div aria-hidden className="dot-grid pointer-events-none absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]" />
          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <div className="eyebrow mb-2 !text-acid-200/80">No backend · No account · Just algorithms</div>
              <h2 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-mist-50 sm:text-4xl">Ready to trace your first algorithm?</h2>
              <p className="mt-3 text-[14px] leading-relaxed text-mist-300">
                Start with the river-crossing BFS or jump straight to the full explorer. Every trace, visual state and result is computed
                live in your browser.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/puzzles" className="btn-primary !px-5 !py-3 !text-[14px]">
                Browse all puzzles
                <ArrowUpRight size={15} />
              </Link>
              <Link to="/puzzle/1" className="btn-secondary !px-5 !py-3 !text-[14px]">
                Open Puzzle 01
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
