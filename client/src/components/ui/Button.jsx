import { Link } from 'react-router-dom';
import { cx } from '../../utils/format.js';
import Icon from './Icon.jsx';

/**
 * variant: primary | secondary | ghost | danger
 * Renders a router link when `to` is given.
 */
export default function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  busy = false,
  to,
  className,
  children,
  type = 'button',
  disabled,
  ...rest
}) {
  const classes = cx('btn', `btn--${variant}`, size === 'sm' && 'btn--sm', !children && 'btn--icon', className);
  const content = (
    <>
      {icon && <Icon name={icon} size={size === 'sm' ? 16 : 18} />}
      {children && <span>{children}</span>}
    </>
  );

  if (to) {
    return (
      <Link className={classes} to={to} {...rest}>
        {content}
      </Link>
    );
  }

  return (
    <button className={classes} type={type} disabled={disabled || busy} aria-busy={busy || undefined} {...rest}>
      {content}
    </button>
  );
}
