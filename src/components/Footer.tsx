import { Link } from 'react-router-dom';
import { Route } from 'lucide-react';
import { CATEGORIES } from '../engine/categories';

export function Footer() {
  return (
    <footer className="mt-20 border-t border-white/[0.06] bg-ink-950/60">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-acid-300 text-ink-950">
              <Route size={17} strokeWidth={2.6} />
            </span>
            <span className="font-display text-[15px] font-semibold tracking-tight">
              DSA Puzzle <span className="text-acid-200">Lab</span>
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-mist-400">
            71 algorithmic puzzles rebuilt as an interactive lab: the 30 original DSA Assignment 03 challenges (Java logic ported
            to TypeScript and checked against the program’s output) plus all 41 puzzles from <em>Algorithmic Puzzles</em>
            (Levitin &amp; Levitin, 2011, #50–#90).
          </p>
          <p className="mt-4 font-mono text-[11px] text-mist-600">Client-side only · No backend · Progress stays in your browser</p>
        </div>

        <div>
          <div className="eyebrow mb-3">Categories</div>
          <ul className="space-y-2 text-sm text-mist-400">
            {CATEGORIES.map((c) => (
              <li key={c.id}>
                <Link to={`/puzzles?category=${c.id}`} className="transition hover:text-acid-200">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="eyebrow mb-3">Inside the lab</div>
          <ul className="space-y-2 text-sm text-mist-400">
            <li><Link to="/" className="transition hover:text-acid-200">Dashboard</Link></li>
            <li><Link to="/puzzles" className="transition hover:text-acid-200">Puzzle explorer</Link></li>
            <li><Link to="/puzzle/1" className="transition hover:text-acid-200">Start with Puzzle 1</Link></li>
            <li><Link to="/puzzle/50" className="transition hover:text-acid-200">Start with Book Puzzle 50</Link></li>
            <li className="text-mist-600">Source: Assignment3Puzzles.java + AlgorithmicPuzzlesBook.java</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/[0.05]">
        <div className="container-page flex flex-col gap-2 py-5 text-[12px] text-mist-600 sm:flex-row sm:items-center sm:justify-between">
          <span>DSA Puzzle Lab · 71 Challenges. Real Algorithms. Interactive Solutions.</span>
          <span className="font-mono">Java → TypeScript · 30 verified against original stdout + 41 book puzzles</span>
        </div>
      </div>
    </footer>
  );
}
