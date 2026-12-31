import { useId } from 'react';
import { cx, formatPoints, round2 } from '../../utils/format.js';
import { quantityOf, rateOf } from './entryMath.js';

/**
 * One product on the entry sheet, laid out like a paint chip: a band of the product's
 * colour, its name, and a quantity box for each pack size.
 */
export default function ProductChip({ group, quantities, groupPoints, refreshRates, onChange, onStep }) {
  const baseId = useId();

  return (
    <fieldset className={cx('chip', group.retired && 'chip--retired', groupPoints > 0 && 'chip--filled')}>
      <legend className="sr-only">{group.name}</legend>
      <div className="chip__band" style={{ backgroundColor: group.color }} />
      <div className="chip__head">
        <span className="chip__name">{group.name}</span>
        <span className="chip__points">{groupPoints > 0 ? `${formatPoints(groupPoints)} pts` : ''}</span>
      </div>
      {group.retired && <p className="chip__note">No longer in the product list. Kept because it was saved earlier.</p>}

      <div className="chip__rows">
        {group.rows.map((row, index) => {
          const inputId = `${baseId}-${index}`;
          const quantity = quantityOf(quantities, row.key);
          const rate = rateOf(row, refreshRates);
          return (
            <div className="packline" key={row.key}>
              <label className="packline__label" htmlFor={inputId}>
                <span className="packline__size">{row.label}</span>
                <span className="packline__rate">
                  {formatPoints(rate)} {rate === 1 ? 'point' : 'points'} each
                </span>
              </label>

              <div className="qty">
                <button
                  type="button"
                  className="qty__btn"
                  aria-label={`One less ${group.name} ${row.label}`}
                  disabled={quantity === 0}
                  onClick={() => onStep(row.key, -1)}
                >
                  −
                </button>
                <input
                  id={inputId}
                  className="qty__input"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="off"
                  placeholder="0"
                  value={quantities[row.key] ?? ''}
                  onChange={(event) => onChange(row.key, event.target.value)}
                  onFocus={(event) => event.target.select()}
                />
                <button
                  type="button"
                  className="qty__btn"
                  aria-label={`One more ${group.name} ${row.label}`}
                  onClick={() => onStep(row.key, 1)}
                >
                  +
                </button>
              </div>

              <output className="packline__points" htmlFor={inputId}>
                {quantity > 0 ? formatPoints(round2(quantity * rate)) : '–'}
              </output>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
