/**
 * Declarative view model for the Algorithmic Puzzles (book #50–#90) set.
 *
 * Every book puzzle's frame.state is a complete, serialisable ViewSpec.
 * The single BookViz component renders any spec; engine modules never touch
 * the DOM. All data shown comes from the live algorithm state at that frame.
 */

export type Tone = 'acid' | 'sky' | 'amber' | 'rose' | 'violet' | 'teal' | 'muted';

export type StatItem = { label: string; value: string | number | boolean };

export type TokenItem = {
  text: string | number;
  sub?: string;
  tone?: Tone;
  /** Small badge drawn above/next to the token, e.g. "▲" or "1". */
  mark?: string;
  ring?: boolean;
};

export type GridCell =
  | string
  | number
  | {
      text: string | number;
      sub?: string;
      tone?: Tone;
      ring?: boolean;
      dim?: boolean;
    };

type Base = {
  label?: string;
  note?: string;
  stats?: StatItem[];
};

export type ViewSpec = Base &
  (
    | { kind: 'tokens'; items: TokenItem[]; columns?: number }
    | { kind: 'numbers'; items: { value: string | number; label?: string; tone?: Tone }[] }
    | { kind: 'bars'; items: { label: string; value: number; display?: string; tone?: Tone }[]; max?: number }
    | {
        kind: 'grid';
        cells: GridCell[][];
        rowLabels?: string[];
        colLabels?: string[];
        highlight?: [number, number][];
        cellSize?: 'xs' | 'sm' | 'md' | 'lg';
      }
    | {
        kind: 'table';
        rows: (string | number)[][];
        rowHeaders?: string[];
        colHeaders?: string[];
        highlight?: [number, number][];
        cellTones?: Record<string, Tone>;
      }
    | { kind: 'stack'; items: { value: number; label?: string; tone?: Tone }[]; max?: number }
    | { kind: 'pegs'; pegs: { name: string; disks: number[] }[]; moving?: number | null; activePegs?: number[] }
    | { kind: 'sets'; people: { name: string; rumors: number[]; tone?: Tone; sub?: string }[]; maxRumor?: number }
    | { kind: 'perm'; order: number[]; swapped?: [number, number] | null; moveDir?: 'left' | 'right' | null }
    | {
        kind: 'pans';
        pans: { label: string; items: { text: string; tone?: Tone }[]; weight?: string }[];
        verdict?: string;
        verdictTone?: Tone;
      }
    | {
        kind: 'plane';
        points: { x: number; y: number; label?: string }[];
        polygons?: number[][];
        current?: number[];
        medianX?: number;
        medianY?: number;
        chosen?: { x: number; y: number };
        xLabel?: string;
        yLabel?: string;
      }
  );

export type ViewKind = ViewSpec['kind'];
