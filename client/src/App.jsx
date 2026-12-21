import { Link, NavLink, Route, Routes } from 'react-router';
import { Rack } from './components/Rack.jsx';
import { Dashboard } from './pages/Dashboard.jsx';
import { Graveyard } from './pages/Graveyard.jsx';
import { NotFound } from './pages/NotFound.jsx';
import { Resources } from './pages/Resources.jsx';

export function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <Link className="brand" to="/">
          <Rack mood="zombie" />
          Cloud Zombie Hunter
        </Link>
        <nav aria-label="Main">
          <NavLink to="/" end>
            Dashboard
          </NavLink>
          <NavLink to="/resources">Resources</NavLink>
          <NavLink to="/graveyard">Graveyard</NavLink>
        </nav>
      </header>

      <main id="main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="/graveyard" element={<Graveyard />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer className="site-footer">
        Costs are estimates in rupees, using a 30-day month. This app only updates your list. It
        never changes real cloud resources.
      </footer>
    </>
  );
}
