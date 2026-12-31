import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useSettings } from '../../context/SettingsContext.jsx';
import Button from '../ui/Button.jsx';
import BottomNav from './BottomNav.jsx';
import BrandMark from './BrandMark.jsx';
import Sidebar from './Sidebar.jsx';

/**
 * Sidebar plus page area. On phones and tablets the sidebar becomes a slide-in menu
 * and a bottom bar carries the everyday pages.
 */
export default function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { settings } = useSettings();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="shell">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="shell__main">
        <header className="topbar no-print">
          <Button variant="ghost" icon="menu" aria-label="Open menu" onClick={() => setMenuOpen(true)} />
          <BrandMark height={30} alt={settings.companyName} />
          <span className="topbar__title">Outlet points</span>
        </header>
        <main className="page">
          <Outlet />
        </main>
        <BottomNav onMore={() => setMenuOpen(true)} />
      </div>
    </div>
  );
}
