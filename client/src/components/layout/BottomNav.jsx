import { NavLink } from 'react-router-dom';
import { cx } from '../../utils/format.js';
import Icon from '../ui/Icon.jsx';
import { QUICK_NAV } from './navigation.js';

/** Bottom bar for phones and tablets. "More" opens the full menu. */
export default function BottomNav({ onMore }) {
  return (
    <nav className="bottomnav no-print" aria-label="Quick">
      {QUICK_NAV.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) => cx('bottomnav__item', isActive && 'bottomnav__item--active')}
        >
          <Icon name={item.icon} size={22} />
          <span>{item.label}</span>
        </NavLink>
      ))}
      <button type="button" className="bottomnav__item" onClick={onMore}>
        <Icon name="menu" size={22} />
        <span>More</span>
      </button>
    </nav>
  );
}