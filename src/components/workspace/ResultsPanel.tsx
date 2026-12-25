import { useEffect, useState } from 'react';
import { ArrowRight, Check, CheckCircle2, Clipboard, ClipboardCheck, Lock, ShieldCheck, Sparkles, Terminal } from 'lucide-react';
import type { SolveOutput } from '../../engine/types';
import { CheckRow, cn } from '../ui';

type Props = {
  output: SolveOutput | null;
  unlocked: boolean;
  onSkipToEnd: () => void;
};

export function ResultsPanel({ output, unlocked, onSkipToEnd }: Props) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [output]);

  const copyJava = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output.javaOutput);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="card p-4 sm:p-5" aria-labelledby="results-heading">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-mist-300">
            <Sparkles size={12} />
          </span>
          <h2 id="results-heading" className="font-display text-sm font-semibold tracking-tight text-mist-100">
            Results
          </h2>
        </div>
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider',
            output && unlocked ? 'bg-acid-300/10 text-acid-200' : 'bg-white/[0.04] text-mist-500',
          )}
        >
          {output && unlocked ? <CheckCircle2 size={11} /> : <Lock size={10} />}
          {output && unlocked ? 'Unlocked' : 'Locked'}
        </span>
      </div>

      {!output && (
        <div className="rounded-2xl border border-dashed border-white/[0.09] bg-white/[0.015] px-4 py-7 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-2xl border border-white/[0.07] bg-white/[0.03] text-mist-500">
            <Lock size={17} />
          </div>
          <p className="text-[13px] font-medium text-mist-200">No results yet</p>
          <p className="mx-auto mt-1.5 max-w-[250px] text-[12px] leading-relaxed text-mist-500">
            Press <span className="font-medium text-mist-300">Solve</span> to run the algorithm. The answer unlocks once the trace reaches its final frame.
          </p>
        </div>
      )}

      {output && !unlocked && (
        <div className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
          <div aria-hidden className="pointer-events-none select-none blur-[7px] opacity-45">
            <div className="font-mono text-[10px] uppercase tracking-wider text-acid-300/80">{output.answerLabel ?? 'Answer'}</div>
            <div className="mt-1 font-display text-xl font-semibold leading-snug text-mist-100">{output.answer}</div>
            <div className="mt-3 h-2 w-full rounded-full bg-white/10" />
            <div className="mt-2 h-2 w-4/5 rounded-full bg-white/10" />
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="h-12 rounded-xl bg-white/[0.06]" />
              <div className="h-12 rounded-xl bg-white/[0.06]" />
            </div>
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-ink-950/55 px-5 text-center backdrop-blur-[2px]">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-acid-300/25 bg-acid-300/[0.08] text-acid-200">
              <Lock size={17} />
            </span>
            <div>
              <p className="text-[13px] font-medium text-mist-100">Results unlock at the final frame</p>
              <p className="mt-1 text-[12px] leading-relaxed text-mist-400">Step through the trace, or jump straight to the answer.</p>
            </div>
            <button type="button" onClick={onSkipToEnd} className="btn-primary !px-4 !py-2 !text-[12px]">
              Skip to results
              <ArrowRight size={13} />
            </button>
          </div>
        </div>
      )}

      {output && unlocked && (
        <div className="space-y-5">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-acid-300/80">{output.answerLabel ?? 'Answer'}</div>
            <div className="mt-1.5 break-words font-display text-[22px] font-semibold leading-tight tracking-tight text-mist-100">{output.answer}</div>
            <p className="mt-2.5 text-[12.5px] leading-relaxed text-mist-300">{output.summary}</p>
          </div>

          {output.metrics.length > 0 && (
            <div>
              <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-mist-500">Key numbers</div>
              <div className="grid grid-cols-2 gap-2">
                {output.metrics.map((m, i) => (
                  <div key={`${m.label}-${i}`} className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5" title={m.hint}>
                    <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-mist-500">{m.label}</div>
                    <div className="mt-1 break-words font-mono text-[15px] font-medium leading-snug text-mist-100">{m.value}</div>
                    {m.hint && <div className="mt-0.5 text-[10px] leading-snug text-mist-600">{m.hint}</div>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {output.checks && output.checks.length > 0 && (
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-mist-500">Verification checks</span>
                <span className={cn('font-mono text-[10px]', output.checks.every((c) => c.ok) ? 'text-acid-300' : 'text-amber-300')}>
                  {output.checks.filter((c) => c.ok).length} / {output.checks.length} passed
                </span>
              </div>
              <ul className="space-y-1.5">
                {output.checks.map((c, i) => (
                  <CheckRow key={`${c.label}-${i}`} check={c} />
                ))}
              </ul>
            </div>
          )}

          <div>
            <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-mist-500">
              <ShieldCheck size={12} />
              Why the answer is correct
            </div>
            <ul className="space-y-2">
              {output.explanation.map((line, i) => (
                <li key={i} className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-mist-300">
                  <span className="mt-[7px] h-1 w-1 flex-none rounded-full bg-acid-300/80" aria-hidden />
                  <span className="min-w-0 break-words">{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <details className="group rounded-2xl border border-white/[0.06] bg-ink-950/60">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3.5 py-3 text-[12px] font-medium text-mist-200 transition hover:text-mist-50 [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-2">
                <Terminal size={13} className="text-mist-400" />
                Original Java stdout
                <span className="font-mono text-[10px] font-normal text-mist-500">byte-for-byte</span>
              </span>
              <span className="font-mono text-[10px] text-mist-500 transition group-open:rotate-180">▾</span>
            </summary>
            <div className="border-t border-white/[0.05] p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-[10px] text-mist-500">Exact output for these inputs</span>
                <button type="button" onClick={copyJava} className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] px-2.5 py-1 font-mono text-[10px] text-mist-300 transition hover:border-acid-300/40 hover:text-acid-100">
                  {copied ? <ClipboardCheck size={11} className="text-acid-300" /> : <Clipboard size={11} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="java-output max-h-60 overflow-auto rounded-xl bg-ink-950/80 p-3 text-mist-200">{output.javaOutput}</pre>
            </div>
          </details>

          <div className="flex items-start gap-2 rounded-xl border border-acid-300/15 bg-acid-300/[0.04] px-3 py-2.5 text-[11.5px] leading-relaxed text-mist-300">
            <Check size={13} className="mt-0.5 flex-none text-acid-300" />
            <span>
              This answer was produced by the ported Java algorithm, not a lookup table. Open the{' '}
              <span className="font-medium text-mist-100">Java source</span> tab to compare it line by line.
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
