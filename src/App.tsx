import { useEffect } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { EmptyState } from './components/ui';
import Dashboard from './pages/Dashboard';
import Explorer from './pages/Explorer';
import Workspace from './pages/Workspace';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function NotFound() {
  return (
    <div className="container-page py-16">
      <EmptyState
        title="Page not found"
        body="That route does not exist in the lab. Head back to the dashboard or browse all 71 puzzles."
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/" className="btn-primary">
              Back to dashboard
            </Link>
            <Link to="/puzzles" className="btn-secondary">
              Browse puzzles
            </Link>
          </div>
        }
      />
    </div>
  );
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/puzzles" element={<Explorer />} />
          <Route path="/puzzle/:id" element={<Workspace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
