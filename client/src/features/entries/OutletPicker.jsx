import { useEffect, useRef } from 'react';
import { cx, formatPoints } from '../../utils/format.js';

/**
 * The outlets for the chosen day, each showing whether its points are in.
 * A vertical list on wide screens, a sideways-scrolling strip on phones.
 */
export default function OutletPicker({ outlets, selectedId, onSelect }) {
  const activeRef = useRef(null);

  // On phones the list scrolls sideways, so bring the chosen outlet into view.
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [selectedId]);

  return (
    <ul className="outlet-list" aria-label="Outlets">
      {outlets.map((outlet) => (
        <li key={outlet.outletId}>
          <button
            type="button"
            ref={outlet.outletId === selectedId ? activeRef : null}
            className={cx('outlet-item', outlet.outletId === selectedId && 'outlet-item--active')}
            aria-current={outlet.outletId === selectedId ? 'true' : undefined}
            onClick={() => onSelect(outlet.outletId)}
          >
            <span className={cx('outlet-item__dot', outlet.submitted && 'outlet-item__dot--done')} aria-hidden="true" />
            <span className="outlet-item__text">
              <span className="outlet-item__name">{outlet.name}</span>
              <span className="outlet-item__status">
                {outlet.submitted ? `${formatPoints(outlet.totalPoints)} points submitted` : 'Not submitted yet'}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
