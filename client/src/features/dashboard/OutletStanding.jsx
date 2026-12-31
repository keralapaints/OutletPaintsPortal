import StrokeProgress from '../../components/ui/StrokeProgress.jsx';
import { formatPercent, formatPoints } from '../../utils/format.js';

/** Outlets ranked by how much of their monthly target they have reached. */
export default function OutletStanding({ outlets }) {
  const ranked = [...outlets].sort(
    (a, b) => (b.achievement ?? -1) - (a.achievement ?? -1) || b.totalPoints - a.totalPoints
  );

  return (
    <ol className="standing">
      {ranked.map((outlet) => (
        <li key={outlet.outletId} className="standing__row">
          <div className="standing__top">
            <span className="standing__name">{outlet.name}</span>
            <span className="standing__figure">
              {formatPoints(outlet.totalPoints)}
              {outlet.monthlyTarget > 0 && (
                <span className="muted">
                  {' '}
                  of {formatPoints(outlet.monthlyTarget)} ({formatPercent(outlet.achievement)})
                </span>
              )}
            </span>
          </div>
          <StrokeProgress value={outlet.totalPoints} target={outlet.monthlyTarget} size="sm" label={`${outlet.name} progress`} />
        </li>
      ))}
    </ol>
  );
}
