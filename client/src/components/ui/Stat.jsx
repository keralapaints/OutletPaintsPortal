import { cx } from '../../utils/format.js';

/** A single figure with its label, and an optional line of context underneath. */
export default function Stat({ label, value, sub, tone }) {
  return (
    <div className="stat">
      <dt className="stat__label">{label}</dt>
      <dd className={cx('stat__value', tone && `stat__value--${tone}`)}>{value}</dd>
      {sub && <dd className="stat__sub">{sub}</dd>}
    </div>
  );
}
