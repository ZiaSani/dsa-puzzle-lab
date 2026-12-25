import { useId, type ReactNode } from 'react';
import { Lock, RotateCcw, Sparkles, TriangleAlert } from 'lucide-react';
import type { PuzzleMeta } from '../../engine/catalog';
import { BOOK_INPUTS } from '../../engine/bookInputs';
import { cn } from '../ui';

type Props = {
  meta: PuzzleMeta;
  draft: any;
  error: string | null;
  onChange: (next: any) => void;
  onReset: () => void;
};

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

/** Text fields accept anything; validation happens in the puzzle's parse(). */
function Field({
  label,
  hint,
  children,
  htmlFor,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  htmlFor?: string;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[12px] font-medium text-mist-200">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-[11px] leading-relaxed text-mist-500">{hint}</p>}
    </div>
  );
}

function TextInput({
  id,
  value,
  onChange,
  placeholder,
  mono = true,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  mono?: boolean;
}) {
  return (
    <input
      id={id}
      type="text"
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      autoComplete="off"
      spellCheck={false}
      className={cn('input-dark !py-2', mono && 'font-mono !text-[13px]')}
    />
  );
}

function NumInput({
  id,
  value,
  onChange,
  min,
  max,
  step = 1,
  ariaLabel,
  className,
}: {
  id?: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <input
      id={id}
      type="number"
      inputMode="numeric"
      aria-label={ariaLabel}
      value={Number.isFinite(value) ? value : ''}
      min={min}
      max={max}
      step={step}
      onChange={(e) => onChange(e.target.value === '' ? NaN : Number(e.target.value))}
      className={cn('input-dark !py-2 font-mono !text-[13px] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none', className)}
    />
  );
}

function NumField({
  label,
  hint,
  value,
  onChange,
  min,
  max,
  suffix,
}: {
  label: string;
  hint?: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  suffix?: string;
}) {
  const id = useId();
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <div className="relative">
        <NumInput id={id} value={value} onChange={onChange} min={min} max={max} className={suffix ? '!pr-10' : undefined} />
        {suffix && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[11px] text-mist-500">{suffix}</span>}
      </div>
    </Field>
  );
}

/** Generic editor for the 41 book puzzles (#50–#90), driven by BOOK_INPUTS. */
function BookEditor({ id, draft, onChange }: { id: number; draft: any; onChange: (next: any) => void }) {
  const fields = BOOK_INPUTS[id] ?? [];
  const set = (patch: Record<string, any>) => onChange({ ...draft, ...patch });
  if (fields.length === 0) return null;
  return (
    <div className="space-y-3.5">
      {fields.map((f) => {
        if (f.options) {
          const current = String(draft[f.key] ?? '');
          return (
            <Field key={f.key} label={f.label} hint={f.hint}>
              <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/[0.07] bg-ink-950/60 p-1">
                {f.options.map((o) => (
                  <button
                    key={o.value}
                    type="button"
                    aria-pressed={current === o.value}
                    onClick={() => set({ [f.key]: o.value })}
                    className={cn(
                      'rounded-lg px-2 py-1.5 text-[12px] font-medium transition',
                      current === o.value ? 'bg-acid-300 text-ink-950' : 'text-mist-400 hover:bg-white/[0.05] hover:text-mist-100',
                    )}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </Field>
          );
        }
        const value = draft[f.key];
        if (typeof value === 'number') {
          return (
            <NumField
              key={f.key}
              label={f.label}
              hint={f.hint}
              value={value}
              min={f.min}
              max={f.max}
              onChange={(v) => set({ [f.key]: v })}
            />
          );
        }
        return (
          <Field key={f.key} label={f.label} hint={f.hint} htmlFor={`book-${id}-${f.key}`}>
            <TextInput
              id={`book-${id}-${f.key}`}
              value={typeof value === 'string' ? value : ''}
              onChange={(v) => set({ [f.key]: v })}
              placeholder={f.placeholder}
            />
          </Field>
        );
      })}
    </div>
  );
}

/** Puzzle-specific editors. Each returns the updated draft via onChange. */
function Editor({ meta, draft, onChange }: { meta: PuzzleMeta; draft: any; onChange: (next: any) => void }) {
  const id = meta.id;
  const set = (patch: Record<string, any>) => onChange({ ...draft, ...patch });

  // Puzzles #50–#90 (the Algorithmic Puzzles book set) share one declarative editor.
  if (id >= 50) return <BookEditor id={id} draft={draft} onChange={onChange} />;

  switch (id) {
    case 2:
      return (
        <Field label="Pairs of gloves per colour" htmlFor="p2-counts" hint="Comma-separated whole numbers (1–8 colours, 1–99 pairs each). Java default: 5, 3, 2.">
          <TextInput id="p2-counts" value={draft.countsText ?? ''} onChange={(v) => set({ countsText: v })} placeholder="5, 3, 2" />
        </Field>
      );

    case 3:
      return (
        <Field label="Number of right triangles (n)" htmlFor="p3-n" hint="2–24. The rectangle is cut into n right triangles with n − 1 cuts.">
          <NumInput id="p3-n" value={draft.n} onChange={(v) => set({ n: v })} min={2} max={24} />
        </Field>
      );

    case 4:
      return (
        <Field label="Soldiers (n)" htmlFor="p4-n" hint="1–400. The Java loop performs n ferry cycles, each cycling 4 soldiers through the boat.">
          <NumInput id="p4-n" value={draft.n} onChange={(v) => set({ n: v })} min={1} max={400} />
        </Field>
      );

    case 5:
      return (
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[12px] font-medium text-mist-200">Target grid</span>
            <span className="font-mono text-[10px] text-mist-500">permutation of 1–16</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {(draft.target as number[][]).map((row, r) =>
              row.map((v, c) => (
                <NumInput
                  key={`${r}-${c}`}
                  ariaLabel={`Target row ${r + 1} column ${c + 1}`}
                  value={v}
                  min={1}
                  max={16}
                  onChange={(nv) => {
                    const target = (draft.target as number[][]).map((rr, ri) => (ri === r ? rr.map((vv, ci) => (ci === c ? nv : vv)) : [...rr]));
                    set({ target });
                  }}
                  className="!px-2 !text-center"
                />
              )),
            )}
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-mist-500">
            The original grid is fixed to 1..16 in row-major order. Row exchanges and column exchanges each preserve both the row-set and
            column-set multisets, so YES requires both signatures to match.
          </p>
        </div>
      );

    case 6:
      return (
        <Field label="Target count (n)" htmlFor="p6-n" hint="1–1,000. Java default 1000. The closed form uses n mod 8; the simulation walks the fingers for comparison.">
          <NumInput id="p6-n" value={draft.n} onChange={(v) => set({ n: v })} min={1} max={1000} />
        </Field>
      );

    case 7:
      return (
        <Field label="Crossing times in minutes" htmlFor="p7-times" hint="Comma-separated, 2–5 people, each 1–100. Java default: 1, 2, 5, 10.">
          <TextInput id="p7-times" value={draft.timesText ?? ''} onChange={(v) => set({ timesText: v })} placeholder="1, 2, 5, 10" />
        </Field>
      );

    case 8:
      return (
        <Field label="Jigsaw sections (n)" htmlFor="p8-n" hint="2–2,000. Each merge lowers the section count by exactly one (n − 1 moves).">
          <NumInput id="p8-n" value={draft.n} onChange={(v) => set({ n: v })} min={2} max={2000} />
        </Field>
      );

    case 9:
      return (
        <Field label="Table size (n)" htmlFor="p9-n" hint="1–12. The n × n table has entry r + c + 1 (1-based) in cell (r, c). Java default n = 10.">
          <NumInput id="p9-n" value={draft.n} onChange={(v) => set({ n: v })} min={1} max={12} />
        </Field>
      );

    case 10:
      return (
        <div className="space-y-4">
          <div>
            <span className="mb-1.5 block text-[12px] font-medium text-mist-200">Test mode</span>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/[0.07] bg-ink-950/60 p-1">
              {(
                [
                  ['all', 'All 8 positions'],
                  ['single', 'One fake coin'],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => set({ mode })}
                  aria-pressed={draft.mode === mode}
                  className={cn(
                    'rounded-lg px-2 py-1.5 text-[12px] font-medium transition',
                    draft.mode === mode ? 'bg-acid-300 text-ink-950' : 'text-mist-400 hover:bg-white/[0.05] hover:text-mist-100',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {draft.mode === 'single' ? (
            <NumField label="Fake coin position" hint="1–8. The lighter coin is found by the two-weighing decision tree." value={draft.fake} onChange={(v) => set({ fake: v })} min={1} max={8} />
          ) : (
            <p className="text-[11px] leading-relaxed text-mist-500">
              Every position 1..8 is tested with the Java strategy: weigh 1–3 vs 4–6, then narrow down to one coin in at most 2 weighings.
            </p>
          )}
        </div>
      );

    case 11:
      return (
        <>
          <div className="grid grid-cols-2 gap-3">
            <NumField label="Stacks" hint="2–15" value={draft.stacks} onChange={(v) => set({ stacks: v })} min={2} max={15} />
            <NumField label="Genuine coin" hint="grams, 1–100" value={draft.genuine} onChange={(v) => set({ genuine: v })} min={1} max={100} suffix="g" />
          </div>
          <NumField label="Fake coin weight" hint="grams, 1–100 and different from genuine (lighter or heavier)" value={draft.fake} onChange={(v) => set({ fake: v })} min={1} max={100} suffix="g" />
        </>
      );

    case 13:
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <NumField label="Rows" value={draft.rows} onChange={(v) => set({ rows: v })} min={2} max={10} />
            <NumField label="Columns" value={draft.cols} onChange={(v) => set({ cols: v })} min={2} max={10} />
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[12px] font-medium text-mist-200">Blocked cells</span>
              <span className="font-mono text-[10px] text-mist-500">click to toggle</span>
            </div>
            <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${Math.max(2, Math.min(10, Number.isFinite(draft.cols) ? draft.cols : 2))}, minmax(0, 1fr))` }}>
              {Array.from({ length: (Number.isFinite(draft.rows) ? Math.max(0, Math.min(10, draft.rows)) : 0) * (Number.isFinite(draft.cols) ? Math.max(0, Math.min(10, draft.cols)) : 0) }, (_, k) => {
                const cols = Math.min(10, draft.cols);
                const r = Math.floor(k / cols);
                const c = k % cols;
                const endpoint = (r === 0 && c === 0) || (r === draft.rows - 1 && c === draft.cols - 1);
                const blocked: [number, number][] = Array.isArray(draft.blocked) ? draft.blocked : [];
                const isBlocked = blocked.some(([br, bc]) => br === r && bc === c);
                return (
                  <button
                    key={k}
                    type="button"
                    disabled={endpoint}
                    aria-label={`Cell row ${r + 1}, column ${c + 1}${endpoint ? ' (start or destination, cannot be blocked)' : ''}`}
                    aria-pressed={isBlocked}
                    onClick={() => {
                      const inside = blocked.filter(([br, bc]) => br >= 0 && br < draft.rows && bc >= 0 && bc < draft.cols);
                      set({ blocked: isBlocked ? inside.filter(([br, bc]) => !(br === r && bc === c)) : [...inside, [r, c]] });
                    }}
                    className={cn(
                      'flex aspect-[1.15] items-center justify-center rounded-lg border font-mono text-[9px] transition',
                      endpoint
                        ? 'cursor-not-allowed border-acid-300/25 bg-acid-300/[0.08] text-acid-200/80'
                        : isBlocked
                          ? 'border-rose-300/50 bg-rose-400/20 text-rose-100 hover:bg-rose-400/30'
                          : 'border-white/[0.07] bg-white/[0.025] text-mist-500 hover:border-white/20 hover:bg-white/[0.06]',
                    )}
                  >
                    {endpoint ? (r === 0 ? 'A' : 'B') : isBlocked ? '✕' : `${r + 1},${c + 1}`}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-mist-500">The start (A) and destination (B) cannot be blocked. Cells are coordinates in 1-based display order; click any cell to block or free it.</p>
          </div>
        </div>
      );

    case 16:
      return (
        <Field label="Pancakes to fry" htmlFor="p16-tests" hint="Comma-separated counts n, each 1–12. Each pancake has two sides and the pan holds two at a time. Java default: 1, 2, 3, 4, 5, 7.">
          <TextInput id="p16-tests" value={draft.testsText ?? ''} onChange={(v) => set({ testsText: v })} placeholder="1, 2, 3, 4, 5, 7" />
        </Field>
      );

    case 17:
      return (
        <Field label="Verify up to n moves" htmlFor="p17-maxn" hint="1–8. For each n the Java formula is cross-checked against BFS: (a) 8-direction king, (b) 4 orthogonal moves.">
          <NumInput id="p17-maxn" value={draft.maxN} onChange={(v) => set({ maxN: v })} min={1} max={8} />
        </Field>
      );

    case 19:
      return (
        <Field label="Total digits printed" htmlFor="p19-digits" hint="1–2889. Java default: 1578 digits, which should give 575 pages.">
          <TextInput id="p19-digits" value={draft.digitsText ?? ''} onChange={(v) => set({ digitsText: v })} placeholder="1578" />
        </Field>
      );

    case 20: {
      const triangle: number[][] = Array.isArray(draft.triangle) ? draft.triangle : [];
      return (
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[12px] font-medium text-mist-200">Number triangle</span>
            <span className="font-mono text-[10px] text-mist-500">{triangle.length} rows · 2–6 allowed</span>
          </div>
          <div className="space-y-1.5">
            {triangle.map((row, r) => (
              <div key={r} className="flex items-center gap-1.5">
                {row.map((v, c) => (
                  <NumInput
                    key={c}
                    ariaLabel={`Row ${r + 1}, number ${c + 1}`}
                    value={v}
                    onChange={(nv) => {
                      const next = triangle.map((rr, ri) => (ri === r ? rr.map((vv, ci) => (ci === c ? nv : vv)) : rr));
                      set({ triangle: next });
                    }}
                    className="min-w-0 flex-1 !px-1.5 !text-center"
                  />
                ))}
              </div>
            ))}
          </div>
          <div className="mt-2.5 flex gap-2">
            <button
              type="button"
              className="btn-secondary !px-3 !py-1.5 !text-[11px]"
              disabled={triangle.length >= 6}
              onClick={() => {
                const n = triangle.length;
                set({ triangle: [...triangle.map((r) => [...r]), new Array<number>(n + 1).fill(0)] });
              }}
            >
              Add row
            </button>
            <button
              type="button"
              className="btn-secondary !px-3 !py-1.5 !text-[11px]"
              disabled={triangle.length <= 2}
              onClick={() => set({ triangle: triangle.slice(0, -1).map((r) => [...r]) })}
            >
              Remove row
            </button>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-mist-500">Each row holds one more number than the row above. Values are whole numbers from −9999 to 9999; a move descends diagonally to either child.</p>
        </div>
      );
    }

    case 21:
      return (
        <Field label="Values of n to classify" htmlFor="p21-list" hint="Comma-separated, 1–20 values each 1–30. Java default: 2, 3, 4, 5, 6, 7, 9.">
          <TextInput id="p21-list" value={draft.listText ?? ''} onChange={(v) => set({ listText: v })} placeholder="2, 3, 4, 5, 6, 7, 9" />
        </Field>
      );

    case 22: {
      const beat: boolean[][] = draft.beat ?? [];
      return (
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[12px] font-medium text-mist-200">Beat matrix</span>
            <span className="font-mono text-[10px] text-mist-500">click a cell → row team wins</span>
          </div>
          <div className="grid gap-1" style={{ gridTemplateColumns: '22px repeat(5, minmax(0, 1fr))' }}>
            <span />
            {[1, 2, 3, 4, 5].map((t) => (
              <span key={t} className="text-center font-mono text-[10px] text-mist-500">
                T{t}
              </span>
            ))}
            {beat.map((row, i) => (
              <div key={i} className="contents">
                <span className="flex items-center justify-center font-mono text-[10px] text-mist-500">T{i + 1}</span>
                {row.map((v, j) =>
                  i === j ? (
                    <span key={j} className="flex aspect-square items-center justify-center rounded-lg border border-white/[0.04] font-mono text-[10px] text-mist-700">
                      –
                    </span>
                  ) : (
                    <button
                      key={j}
                      type="button"
                      aria-label={`Team ${i + 1} beats team ${j + 1}`}
                      aria-pressed={v}
                      onClick={() => {
                        const next = beat.map((r) => [...r]);
                        const wins = !next[i][j];
                        next[i][j] = wins;
                        next[j][i] = !wins;
                        set({ beat: next });
                      }}
                      className={cn(
                        'flex aspect-square items-center justify-center rounded-lg border font-mono text-[10px] font-semibold transition',
                        v ? 'border-acid-300/50 bg-acid-300/20 text-acid-100 hover:bg-acid-300/30' : 'border-white/[0.07] bg-white/[0.02] text-mist-500 hover:border-white/20 hover:bg-white/[0.06]',
                      )}
                    >
                      {v ? 'W' : '·'}
                    </button>
                  ),
                )}
              </div>
            ))}
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-mist-500">Each pair has exactly one winner: clicking a cell makes that row team beat the column team and clears the reverse result. No ties are allowed.</p>
        </div>
      );
    }

    case 23:
      return (
        <Field label="Flag sequence" htmlFor="p23-seq" hint="1–60 characters using W (white) and R (red). Java default: WRWWRRWR.">
          <TextInput id="p23-seq" value={draft.sequenceText ?? ''} onChange={(v) => set({ sequenceText: v.toUpperCase() })} placeholder="WRWWRRWR" />
        </Field>
      );

    case 24:
      return (
        <Field label="Board size (n × n)" htmlFor="p24-n" hint="2–10. Java sample n = 5. For n = 2 the knight needs only 1 colour (special case in the source).">
          <NumInput id="p24-n" value={draft.n} onChange={(v) => set({ n: v })} min={2} max={10} />
        </Field>
      );

    case 25: {
      const list: { name: string; birth: number; death: number }[] = Array.isArray(draft.scientists) ? draft.scientists : [];
      const update = (next: any[]) => set({ scientists: next });
      return (
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[12px] font-medium text-mist-200">Lifespans</span>
            <span className="font-mono text-[10px] text-mist-500">{list.length} / 12</span>
          </div>
          <div className="space-y-2">
            {list.map((p, i) => (
              <div key={i} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2">
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    aria-label={`Scientist ${i + 1} name`}
                    value={p.name}
                    onChange={(e) => update(list.map((s, k) => (k === i ? { ...s, name: e.target.value } : s)))}
                    className="input-dark min-w-0 flex-1 !py-1.5 !text-[12px]"
                  />
                  <button
                    type="button"
                    aria-label={`Remove ${p.name || `scientist ${i + 1}`}`}
                    title="Remove scientist"
                    disabled={list.length <= 1}
                    onClick={() => update(list.filter((_, k) => k !== i))}
                    className="icon-btn !h-8 !w-8 flex-none text-[15px] disabled:opacity-30"
                  >
                    ×
                  </button>
                </div>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  <label className="flex items-center gap-1.5">
                    <span className="font-mono text-[9px] uppercase tracking-wider text-mist-500">born</span>
                    <NumInput ariaLabel={`${p.name || `Scientist ${i + 1}`} birth year`} value={p.birth} onChange={(v) => update(list.map((s, k) => (k === i ? { ...s, birth: v } : s)))} className="!py-1.5 !text-[12px]" />
                  </label>
                  <label className="flex items-center gap-1.5">
                    <span className="font-mono text-[9px] uppercase tracking-wider text-mist-500">died</span>
                    <NumInput ariaLabel={`${p.name || `Scientist ${i + 1}`} death year`} value={p.death} onChange={(v) => update(list.map((s, k) => (k === i ? { ...s, death: v } : s)))} className="!py-1.5 !text-[12px]" />
                  </label>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn-secondary mt-2.5 !px-3 !py-1.5 !text-[11px]"
            disabled={list.length >= 12}
            onClick={() => {
              let k = list.length + 1;
              const names = new Set(list.map((s) => s.name.trim().toLowerCase()));
              while (names.has(`scientist ${k}`)) k++;
              update([...list, { name: `Scientist ${k}`, birth: 1000 + 100 * (list.length % 10), death: 1100 + 100 * (list.length % 10) }]);
            }}
          >
            + Add scientist
          </button>
          <p className="mt-2 text-[11px] leading-relaxed text-mist-500">Birth year must be earlier than death year. Deaths are processed before births in the same year (events are half-open).</p>
        </div>
      );
    }

    case 26:
      return (
        <Field label="Word" htmlFor="p26-word" hint="2–8 distinct letters A–Z (no spaces or repeats). Java default: TURING.">
          <TextInput id="p26-word" value={draft.word ?? ''} onChange={(v) => set({ word: v.toUpperCase() })} placeholder="TURING" />
        </Field>
      );

    case 30:
      return (
        <Field label="Stick length (n)" htmlFor="p30-n" hint="1–1,000,000,000. Each round cuts every piece: the longer half is ⌈L/2⌉, so cuts follow n → ⌈n/2⌉ → … → 1.">
          <NumInput id="p30-n" value={draft.n} onChange={(v) => set({ n: v })} min={1} max={1000000000} />
        </Field>
      );

    default:
      return null;
  }
}

export function InputPanel({ meta, draft, error, onChange, onReset }: Props) {
  const presets = meta.logic.presets ?? [];
  const isEmptyDraft = Object.keys(draft ?? {}).length === 0;
  const applyPreset = (d: any) => onChange(clone(d));

  return (
    <section className="card p-4 sm:p-5" aria-labelledby="inputs-heading">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-mist-300">
            <Sparkles size={12} />
          </span>
          <h2 id="inputs-heading" className="font-display text-sm font-semibold tracking-tight text-mist-100">
            Inputs
          </h2>
        </div>
        {!meta.fixedInput && (
          <button
            type="button"
            onClick={() => {
              onReset();
            }}
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-mist-400 transition hover:bg-white/[0.05] hover:text-mist-100"
            title="Restore the Java default inputs"
          >
            <RotateCcw size={11} />
            Reset
          </button>
        )}
      </div>

      {error && (
        <div role="alert" className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-300/25 bg-amber-300/[0.07] px-3 py-2.5 text-[12px] leading-relaxed text-amber-100">
          <TriangleAlert size={14} className="mt-0.5 flex-none text-amber-200" />
          <span className="min-w-0 break-words">{error}</span>
        </div>
      )}

      {meta.fixedInput ? (
        <div className="rounded-xl border border-dashed border-white/[0.09] bg-white/[0.015] p-3.5">
          <div className="mb-1.5 flex items-center gap-2 text-[12px] font-medium text-mist-200">
            <Lock size={12} className="text-mist-400" />
            Fixed input
          </div>
          <p className="text-[12px] leading-relaxed text-mist-400">{meta.inputs}</p>
        </div>
      ) : (
        <div className="space-y-4">
          <Editor meta={meta} draft={draft ?? {}} onChange={onChange} />
          {presets.length > 0 && (
            <div className="border-t border-white/[0.06] pt-3.5">
              <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-mist-500">Examples</div>
              <div className="flex flex-wrap gap-1.5">
                {presets.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => applyPreset(p.draft)}
                    className="rounded-full border border-white/[0.08] bg-white/[0.025] px-2.5 py-1 text-left text-[11px] leading-tight text-mist-300 transition hover:border-acid-300/40 hover:bg-acid-300/[0.08] hover:text-acid-100"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {meta.fixedInput && presets.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <button key={p.label} type="button" onClick={() => applyPreset(p.draft)} className="rounded-full border border-white/[0.08] bg-white/[0.025] px-2.5 py-1 text-[11px] text-mist-300 transition hover:border-acid-300/40 hover:bg-acid-300/[0.08] hover:text-acid-100">
              {p.label}
            </button>
          ))}
        </div>
      )}

      {!meta.fixedInput && isEmptyDraft && (
        <p className="mt-3 font-mono text-[10px] text-mist-600">Press Reset to restore the default draft.</p>
      )}
    </section>
  );
}
