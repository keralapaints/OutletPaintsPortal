import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';
import { cx } from '../../utils/format.js';
import Button from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';
import BrandMark from './BrandMark.jsx';
import { NAV_GROUPS } from './navigation.js';

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const { settings } = useSettings();

  return (
    <>
      {open && <div className="sidebar-scrim no-print" onClick={onClose} aria-hidden="true" />}
      <aside className={cx('sidebar no-print', open && 'sidebar--open')}>
        <div className="brand">
          <BrandMark height={64} alt={settings.companyName} />
          <p className="brand__sub">Outlet points</p>
        </div>

        <nav className="nav" aria-label="Main">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="nav__group">
              <p className="nav__heading">{group.label}</p>
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => cx('nav__link', isActive && 'nav__link--active')}
                >
                  <Icon name={item.icon} />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar__foot">
          <div className="sidebar__user">
            <p className="sidebar__user-name">{user?.name}</p>
            <p className="sidebar__user-mail">{user?.email}</p>
          </div>
          <Button variant="ghost" size="sm" icon="logout" aria-label="Sign out" title="Sign out" onClick={logout} />
        </div>
      </aside>
    </>
  );
}
