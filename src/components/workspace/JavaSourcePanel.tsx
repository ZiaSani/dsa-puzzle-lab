import { useState } from 'react';
import { Check, Clipboard, ClipboardCheck, FileCode2 } from 'lucide-react';
import type { PuzzleMeta } from '../../engine/catalog';
import { JAVA_CLASS_NAME, JAVA_SOURCE } from '../../engine/javaSource';

export function JavaSourcePanel({ meta }: { meta: PuzzleMeta }) {
  const [copied, setCopied] = useState(false);
  const source = JAVA_SOURCE[meta.id];
  const isBook = meta.id >= 50;
  const className = isBook ? 'AlgorithmicPuzzlesBook' : JAVA_CLASS_NAME;

  const copy = async () => {
    if (!source) return;
    try {
      await navigator.clipboard.writeText(source);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="card overflow-hidden" aria-labelledby="java-heading">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-xl border border-amber-300/20 bg-amber-300/[0.07] text-amber-200">
            <FileCode2 size={14} />
          </span>
          <div>
            <h2 id="java-heading" className="font-display text-sm font-semibold tracking-tight text-mist-100">
              {className}.java
            </h2>
            <p className="font-mono text-[10px] text-mist-500">{meta.sourceMethod}</p>
          </div>
        </div>
        {source && (
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] text-mist-300 transition hover:border-acid-300/40 hover:text-acid-100"
          >
            {copied ? <ClipboardCheck size={12} className="text-acid-300" /> : <Clipboard size={12} />}
            {copied ? 'Copied' : 'Copy source'}
          </button>
        )}
      </div>
      <div className="border-b border-white/[0.05] bg-acid-300/[0.03] px-4 py-2.5 sm:px-5">
        <p className="flex items-start gap-2 text-[11.5px] leading-relaxed text-mist-400">
          <Check size={13} className="mt-0.5 flex-none text-acid-300" />
          <span>
            {isBook ? (
              <>
                An <strong className="font-medium text-mist-200">authored reference implementation</strong> written for this app
                (not code from the book or from the submitted assignment). It implements the same algorithm as the TypeScript
                engine that produces the live trace above, uses the puzzle’s default input, and compiles and runs as{' '}
                <code className="font-mono text-[10.5px] text-mist-300">AlgorithmicPuzzlesBook.java</code> on JDK 17.
              </>
            ) : (
              <>
                The exact method extracted from the submitted assignment, shown verbatim. The app runs a faithful TypeScript port
                of this code and checks the default run against the program’s stdout byte-for-byte.
              </>
            )}
          </span>
        </p>
      </div>
      {source ? (
        <pre className="java-output max-h-[620px] overflow-auto p-4 text-mist-200 sm:p-5">{source}</pre>
      ) : isBook ? (
        <div className="p-6 text-sm text-mist-400">
          The Java reference source for this book puzzle is bundled in <span className="font-mono">AlgorithmicPuzzlesBook.java</span>{' '}
          but was not found in the per-puzzle source map.
        </div>
      ) : (
        <div className="p-6 text-sm text-mist-400">Source for this puzzle is not available in the extracted bundle.</div>
      )}
    </section>
  );
}
