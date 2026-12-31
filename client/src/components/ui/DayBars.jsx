import { formatDate } from '../../utils/dates.js';
import { cx, formatPoints } from '../../utils/format.js';

/**
 * One bar per day of the month, with the combined daily target drawn as a line.
 * days: [{ date, totalPoints, dailyTarget, isFuture, submittedCount }]
 */
export default function DayBars({ days, onSelect }) {
  const target = days[0]?.dailyTarget || 0;
  const peak = Math.max(target, ...days.map((day) => day.totalPoints), 1);
  const scale = peak * 1.12; // leaves headroom above the tallest bar
  const targetAt = target > 0 ? (target / scale) * 100 : null;

  return (
    <div className="daybars">
      <div className="daybars__plot">
        {targetAt != null && (
          <div className="daybars__overlay" aria-hidden="true">
            <div className="daybars__target" style={{ bottom: `${targetAt}%` }}>
              <span>Daily target {formatPoints(target)}</span>
            </div>
          </div>
        )}

        {days.map((day) => {
          const height = day.submittedCount ? Math.max((day.totalPoints / scale) * 100, 1.5) : 0;
          const met = target > 0 && day.totalPoints >= target;
          const dayNumber = Number(day.date.slice(8));
          const showLabel = dayNumber === 1 || dayNumber % 5 === 0;
          const summary = day.submittedCount ? `${formatPoints(day.totalPoints)} points` : 'nothing submitted';

          return (
            <button
              key={day.date}
              type="button"
              className={cx('daybars__col', day.isFuture && 'daybars__col--future')}
              disabled={day.isFuture}
              onClick={() => onSelect?.(day.date)}
              title={`${formatDate(day.date)}: ${summary}`}
              aria-label={`${formatDate(day.date)}: ${summary}`}
            >
              <span className="daybars__track">
                <span className={cx('daybars__bar', met && 'daybars__bar--met')} style={{ height: `${height}%` }} />
              </span>
              <span className={cx('daybars__label', !showLabel && 'daybars__label--minor')}>{dayNumber}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
