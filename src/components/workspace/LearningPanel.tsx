import { AlertTriangle, BookOpen, Gauge, Lightbulb, ListOrdered, Timer, HardDrive } from 'lucide-react';
import type { PuzzleMeta } from '../../engine/catalog';

export function LearningPanel({ meta }: { meta: PuzzleMeta }) {
  const { learn } = meta;
  return (
    <div className="space-y-4">
      <section className="card p-5 sm:p-6" aria-labelledby="learn-what">
        <div className="mb-3 flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-xl border border-acid-300/25 bg-acid-300/[0.08] text-acid-200">
            <BookOpen size={14} />
          </span>
          <h2 id="learn-what" className="font-display text-lg font-semibold tracking-tight text-mist-100">
            What is the algorithm?
          </h2>
        </div>
        <p className="text-[14px] leading-relaxed text-mist-300">{learn.what}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="chip">{meta.concept}</span>
          <span className="chip">Source: {meta.sourceMethod}</span>
        </div>
      </section>

      <section className="card p-5 sm:p-6" aria-labelledby="learn-how">
        <div className="mb-4 flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-xl border border-sky-300/25 bg-sky-300/[0.08] text-sky-200">
            <ListOrdered size={14} />
          </span>
          <h2 id="learn-how" className="font-display text-lg font-semibold tracking-tight text-mist-100">
            How does it work?
          </h2>
        </div>
        <ol className="relative space-y-0">
          {learn.how.map((step, i) => (
            <li key={i} className="relative flex gap-4 pb-5 last:pb-0">
              {i < learn.how.length - 1 && <span aria-hidden className="absolute left-[13px] top-7 h-[calc(100%-1.25rem)] w-px bg-gradient-to-b from-white/15 to-white/[0.04]" />}
              <span className="relative z-10 flex h-7 w-7 flex-none items-center justify-center rounded-full border border-white/10 bg-ink-850 font-mono text-[11px] font-semibold text-acid-200">
                {i + 1}
              </span>
              <p className="pt-0.5 text-[13.5px] leading-relaxed text-mist-300">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card p-5 sm:p-6" aria-labelledby="learn-why">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl border border-acid-300/25 bg-acid-300/[0.08] text-acid-200">
              <Lightbulb size={14} />
            </span>
            <h2 id="learn-why" className="font-display text-lg font-semibold tracking-tight text-mist-100">
              Why is this approach used?
            </h2>
          </div>
          <p className="text-[13.5px] leading-relaxed text-mist-300">{learn.why}</p>
        </section>

        <section className="card p-5 sm:p-6" aria-labelledby="learn-complexity">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl border border-violet-300/25 bg-violet-300/[0.08] text-violet-200">
              <Gauge size={14} />
            </span>
            <h2 id="learn-complexity" className="font-display text-lg font-semibold tracking-tight text-mist-100">
              Time &amp; space complexity
            </h2>
          </div>
          <div className="space-y-2.5">
            <div className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <Timer size={14} className="mt-0.5 flex-none text-acid-300/80" />
              <div>
                <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-mist-500">Time</div>
                <div className="mt-0.5 text-[13px] leading-relaxed text-mist-300">{meta.timeComplexity}</div>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <HardDrive size={14} className="mt-0.5 flex-none text-violet-300/80" />
              <div>
                <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-mist-500">Space</div>
                <div className="mt-0.5 text-[13px] leading-relaxed text-mist-300">{meta.spaceComplexity}</div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <section className="card p-5 sm:p-6" aria-labelledby="learn-mistakes">
        <div className="mb-4 flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-xl border border-amber-300/25 bg-amber-300/[0.08] text-amber-200">
            <AlertTriangle size={14} />
          </span>
          <h2 id="learn-mistakes" className="font-display text-lg font-semibold tracking-tight text-mist-100">
            Common mistakes
          </h2>
        </div>
        <ul className="grid gap-2.5 md:grid-cols-2">
          {learn.mistakes.map((m, i) => (
            <li key={i} className="flex items-start gap-2.5 rounded-xl border border-white/[0.05] bg-white/[0.015] px-3.5 py-3 text-[13px] leading-relaxed text-mist-300">
              <span className="mt-[3px] flex h-4 w-4 flex-none items-center justify-center rounded-full bg-amber-300/15 font-mono text-[9px] font-bold text-amber-200">{i + 1}</span>
              <span>{m}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
