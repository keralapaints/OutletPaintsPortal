import { cx, toneFor } from '../../utils/format.js';

/**
 * Progress towards a target, drawn as a brush stroke of paint.
 * With no target set the track stays empty rather than implying 0%.
 */
export default function StrokeProgress({ value = 0, target = 0, size = 'md', label }) {
  const hasTarget = target > 0;
  const ratio = hasTarget ? value / target : 0;
  const width = Math.max(0, Math.min(100, ratio * 100));
  const tone = hasTarget ? toneFor(ratio * 100) : 'neutral';

  return (
    <div
      className={cx('stroke', `stroke--${size}`, `stroke--${tone}`)}
      role="progressbar"
      aria-label={label || 'Progress towards target'}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(width)}
    >
      <div className="stroke__track">
        {width > 0 && <div className="stroke__fill" style={{ width: `${Math.max(width, 3)}%` }} />}
      </div>
    </div>
  );
}
