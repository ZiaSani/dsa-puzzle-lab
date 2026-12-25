import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, Compass, Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP, categoryCounts, type CategoryId } from '../engine/categories';
import { PUZZLES } from '../engine/catalog';
import { useProgress } from '../context/ProgressContext';
import { CategoryPill, DifficultyPill, EmptyState, cn } from '../components/ui';

const VALID_CATEGORY = new Set<string>(CATEGORIES.map((c) => c.id));

export default function Explorer() {
  const [params, setParams] = useSearchParams();
  const { solved } = useProgress();

  const q = params.get('q') ?? '';
  const rawCategory = params.get('category') ?? 'all';
  const category: CategoryId | 'all' = VALID_CATEGORY.has(rawCategory) ? (rawCategory as CategoryId) : 'all';

  const counts = useMemo(() => categoryCounts(PUZZLES), []);

  const update = (patch: { q?: string | null; category?: string | null }) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [key, value] of Object.entries(patch)) {
          if (value === null || value === '' || (key === 'category' && value === 'all')) next.delete(key);
          else next.set(key, value);
        }
        return next;
      },
      { replace: true },
    );
  };

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return PUZZLES.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (!needle) return true;
      const cat = CATEGORY_MAP[p.category];
      const haystack = [
        p.title,
        p.tagline,
        p.statement,
        p.concept,
        p.algorithm,
        p.objective,
        p.sourceMethod,
        p.difficulty,
        cat.name,
        cat.short,
        `puzzle ${p.id}`,
        `#${p.id}`,
      ]
        .join(' ')
        .toLowerCase();
      return needle.split(/\s+/).every((token) => haystack.includes(token));
    });
  }, [q, category]);

  const hasFilters = q.trim() !== '' || category !== 'all';
  const clearAll = () => setParams(new URLSearchParams(), { replace: true });

  return (
    <div className="container-page pb-16 pt-8 sm:pt-10">
      <div className="max-w-3xl">
        <div className="eyebrow mb-3 flex items-center gap-2">
          <Compass size={13} />
          Puzzle explorer
        </div>
        <h1 className="font-display text-[34px] font-semibold leading-[1.05] tracking-tight text-mist-50 sm:text-5xl">
          Find your next <span className="text-acid-200">algorithm</span> to trace.
        </h1>
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-mist-400">
          71 puzzles — the 30 original Java assignment challenges (#1–#30) and all 41 puzzles from <em>Algorithmic Puzzles</em>{' '}
          (Levitin &amp; Levitin, 2011, #50–#90) — grouped by the idea they teach. Search by title, concept or technique, filter by
          category, and open any puzzle in the interactive workspace.
        </p>
      </div>

      {/* Search + filters */}
      <div className="mt-8 space-y-4">
        <div className="relative max-w-xl">
          <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-mist-500" />
          <input
            type="search"
            value={q}
            onChange={(e) => update({ q: e.target.value })}
            placeholder="Search puzzles — try “Dijkstra”, “pigeonhole”, “backtracking”…"
            aria-label="Search puzzles"
            className="input-dark !rounded-full !py-3 !pl-11 !pr-11 !text-[13.5px]"
          />
          {q && (
            <button
              type="button"
              onClick={() => update({ q: '' })}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-mist-400 transition hover:bg-white/[0.07] hover:text-mist-100"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
          <SlidersHorizontal size={13} className="mr-1 hidden text-mist-600 sm:block" />
          <button
            type="button"
            onClick={() => update({ category: null })}
            aria-pressed={category === 'all'}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium transition',
              category === 'all' ? 'border-acid-300/60 bg-acid-300/[0.12] text-acid-100' : 'border-white/[0.07] bg-white/[0.025] text-mist-400 hover:border-white/20 hover:text-mist-100',
            )}
          >
            All puzzles
            <span className="font-mono text-[10px] opacity-60">{counts.all}</span>
          </button>
          {CATEGORIES.map((c) => {
            const active = category === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => update({ category: active ? null : c.id })}
                aria-pressed={active}
                title={c.blurb}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium transition',
                  active ? 'border-acid-300/60 bg-acid-300/[0.12] text-acid-100' : 'border-white/[0.07] bg-white/[0.025] text-mist-400 hover:border-white/20 hover:text-mist-100',
                )}
              >
                {c.name}
                <span className="font-mono text-[10px] opacity-60">{counts[c.id]}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-mist-500">
          <span aria-live="polite">
            Showing <span className="font-mono text-mist-200">{filtered.length}</span> of {PUZZLES.length} puzzles
            {category !== 'all' && (
              <>
                {' '}
                in <span className="text-mist-200">{CATEGORY_MAP[category].name}</span>
              </>
            )}
            {q.trim() && (
              <>
                {' '}
                matching “<span className="text-mist-200">{q.trim()}</span>”
              </>
            )}
          </span>
          {hasFilters && (
            <button type="button" onClick={clearAll} className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-mist-400 transition hover:bg-white/[0.05] hover:text-acid-200">
              <X size={11} />
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No puzzles match those filters"
            body="Try a shorter search term, a different spelling, or clear the category filter to see all 71 puzzles again."
            action={
              <button type="button" onClick={clearAll} className="btn-primary">
                Clear all filters
              </button>
            }
          />
        </div>
      ) : (
        <motion.ul layout className="mt-5 grid gap-4 md:grid-cols-2 2xl:grid-cols-3" aria-label="Puzzle results">
          <AnimatePresence mode="popLayout" initial={false}>
            {filtered.map((p) => {
              const isSolved = solved.includes(p.id);
              const cat = CATEGORY_MAP[p.category];
              return (
                <motion.li
                  key={p.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="h-full"
                >
                  <Link
                    to={`/puzzle/${p.id}`}
                    aria-label={`Open puzzle ${p.id}: ${p.title}`}
                    className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/[0.07] bg-ink-850/85 p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-acid-300/25 hover:shadow-lift sm:p-6"
                  >
                    <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-acid-300/[0.05] blur-2xl transition-opacity duration-300 group-hover:bg-acid-300/[0.11]" />
                    <div className="relative flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="font-display text-[26px] font-semibold leading-none tracking-tight text-mist-600 transition group-hover:text-acid-300/80">
                          {String(p.id).padStart(2, '0')}
                        </span>
                        <CategoryPill category={p.category} short />
                      </div>
                      <DifficultyPill difficulty={p.difficulty} />
                    </div>

                    <h2 className="relative mt-4 font-display text-[19px] font-semibold leading-snug tracking-tight text-mist-50 transition group-hover:text-acid-100">
                      {p.title}
                    </h2>
                    <p className="relative mt-2 flex-1 text-[13px] leading-relaxed text-mist-400">{p.tagline}</p>

                    <div className="relative mt-4 flex items-center gap-2">
                      <span className="inline-flex items-center rounded-md border border-white/[0.06] bg-white/[0.025] px-2 py-1 font-mono text-[9.5px] uppercase tracking-wider text-mist-500">{cat.short}</span>
                      {isSolved && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-acid-300/10 px-2 py-1 font-mono text-[9.5px] uppercase tracking-wider text-acid-200">
                          <Check size={10} strokeWidth={3} />
                          Solved
                        </span>
                      )}
                    </div>

                    <div className="relative mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4">
                      <span className="min-w-0 truncate pr-3 font-mono text-[10px] uppercase tracking-[0.12em] text-mist-500">{p.concept}</span>
                      <span className="inline-flex flex-none items-center gap-1 text-[12.5px] font-semibold text-acid-200 transition group-hover:gap-2">
                        Start solving
                        <ArrowUpRight size={14} />
                      </span>
                    </div>
                  </Link>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}
