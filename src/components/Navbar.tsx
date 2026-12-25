import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, Compass, LayoutGrid, Route } from 'lucide-react';
import { cn } from './ui';
import { useProgress } from '../context/ProgressContext';
import { PUZZLES } from '../engine/catalog';

const links = [
  { to: '/', label: 'Home', icon: LayoutGrid, end: true },
  { to: '/puzzles', label: 'Puzzles', icon: Compass, end: false },
];

export function Navbar() {
  const location = useLocation();
  const { solved, lastVisited } = useProgress();
  const inWorkspace = location.pathname.startsWith('/puzzle/');

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-ink-950/75 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link to="/" className="group flex items-center gap-2.5" aria-label="DSA Puzzle Lab home">
          <span className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-acid-300 text-ink-950 shadow-acid transition group-hover:scale-105">
            <Route size={17} strokeWidth={2.6} />
          </span>
          <span className="font-display text-[15px] font-semibold tracking-tight text-mist-100">
            DSA Puzzle <span className="text-acid-200">Lab</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1" aria-label="Primary">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium transition',
                  isActive ? 'bg-white/[0.08] text-mist-100' : 'text-mist-400 hover:bg-white/[0.04] hover:text-mist-100',
                )
              }
            >
              <Icon size={14} />
              <span className="hidden sm:inline">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-1.5 font-mono text-[11px] text-mist-400 sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-acid-300" />
            {solved.length}/{PUZZLES.length} solved
          </span>
          {inWorkspace && lastVisited ? (
            <Link to={`/puzzle/${lastVisited}`} className="btn-secondary hidden !px-3.5 !py-2 !text-xs md:inline-flex">
              Resume #{lastVisited}
            </Link>
          ) : (
            <Link to="/puzzles" className="btn-primary !px-4 !py-2 !text-xs">
              Explore
              <ArrowUpRight size={14} />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
