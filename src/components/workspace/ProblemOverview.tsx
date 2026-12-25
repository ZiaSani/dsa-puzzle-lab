import { useState } from 'react';
import { BookOpen, ChevronDown, Compass, Cpu, Info, Layers, Target } from 'lucide-react';
import type { PuzzleMeta } from '../../engine/catalog';
import { cn } from '../ui';

export function ProblemOverview({ meta }: { meta: PuzzleMeta }) {
  const [openNotes, setOpenNotes] = useState(false);

  return (
    <section className="card overflow-hidden" aria-labelledby="problem-heading">
      <div className="p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="chip !border-acid-300/25 !bg-acid-300/[0.07] !text-acid-200">
            <BookOpen size={11} />
            Problem overview
          </span>
          <span className="chip">{meta.concept}</span>
        </div>
        <h2 id="problem-heading" className="sr-only">
          Problem overview
        </h2>
        <p className="text-[15px] leading-relaxed text-mist-200 sm:text-base">{meta.statement}</p>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
            <div className="mb-1.5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-mist-500">
              <Target size={12} className="text-acid-300/80" />
              Objective
            </div>
            <p className="text-[13px] leading-relaxed text-mist-300">{meta.objective}</p>
          </div>
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
            <div className="mb-1.5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-mist-500">
              <Cpu size={12} className="text-sky-300/80" />
              Algorithm
            </div>
            <p className="text-[13px] leading-relaxed text-mist-300">{meta.algorithm}</p>
          </div>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.05] bg-white/[0.015] px-3.5 py-2.5">
            <Layers size={13} className="mt-0.5 flex-none text-mist-500" />
            <div className="min-w-0">
              <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-mist-500">Time complexity</div>
              <div className="mt-0.5 text-[12.5px] leading-relaxed text-mist-300">{meta.timeComplexity}</div>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.05] bg-white/[0.015] px-3.5 py-2.5">
            <Layers size={13} className="mt-0.5 flex-none text-mist-500" />
            <div className="min-w-0">
              <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-mist-500">Space complexity</div>
              <div className="mt-0.5 text-[12.5px] leading-relaxed text-mist-300">{meta.spaceComplexity}</div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-mist-500">
          <span className="inline-flex items-center gap-1.5">
            <Compass size={12} />
            Java source: <code className="font-mono text-[11px] text-mist-300">{meta.sourceMethod}</code>
          </span>
        </div>
      </div>

      <div className="border-t border-white/[0.06] bg-white/[0.012]">
        <button
          type="button"
          onClick={() => setOpenNotes((v) => !v)}
          aria-expanded={openNotes}
          className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition hover:bg-white/[0.02] sm:px-6"
        >
          <span className="flex items-center gap-2 text-[12px] font-medium text-mist-300">
            <Info size={13} className="text-mist-500" />
            Faithfulness notes — what was kept from the Java, and what was generalised
          </span>
          <ChevronDown size={15} className={cn('flex-none text-mist-500 transition-transform', openNotes && 'rotate-180')} />
        </button>
        {openNotes && (
          <div className="space-y-2.5 px-5 pb-5 sm:px-6">
            <p className="text-[12px] leading-relaxed text-mist-400">
              <span className="font-medium text-mist-300">Inputs: </span>
              {meta.inputs}
            </p>
            <ul className="space-y-2">
              {meta.sourceNotes.map((note, i) => (
                <li key={i} className="flex items-start gap-2.5 text-[12px] leading-relaxed text-mist-400">
                  <span className="mt-[7px] h-1 w-1 flex-none rounded-full bg-mist-500" aria-hidden />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
