import { MONTH_NAMES, monthOf, shiftMonth, todayKey } from '../../utils/dates.js';
import Button from './Button.jsx';

const FIRST_YEAR = 2024;

/**
 * Pick a month with two dropdowns (works the same in every browser, unlike
 * <input type="month">), or step one month back or forward.
 */
export default function MonthStepper({ value, onChange, allowFuture = false }) {
  const [year, month] = value.split('-').map(Number);
  const currentMonth = monthOf(todayKey());
  const lastYear = Number(currentMonth.slice(0, 4)) + (allowFuture ? 1 : 0);
  const years = [];
  for (let y = Math.min(FIRST_YEAR, year); y <= Math.max(lastYear, year); y += 1) years.push(y);

  const set = (nextYear, nextMonth) => {
    const next = `${nextYear}-${String(nextMonth).padStart(2, '0')}`;
    onChange(!allowFuture && next > currentMonth ? currentMonth : next);
  };

  return (
    <div className="stepper no-print">
      <Button variant="ghost" size="sm" icon="left" aria-label="Previous month" onClick={() => onChange(shiftMonth(value, -1))} />
      <select className="input stepper__select" aria-label="Month" value={month} onChange={(e) => set(year, Number(e.target.value))}>
        {MONTH_NAMES.map((name, index) => (
          <option key={name} value={index + 1}>
            {name}
          </option>
        ))}
      </select>
      <select className="input stepper__select" aria-label="Year" value={year} onChange={(e) => set(Number(e.target.value), month)}>
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
      <Button
        variant="ghost"
        size="sm"
        icon="right"
        aria-label="Next month"
        disabled={!allowFuture && value >= currentMonth}
        onClick={() => onChange(shiftMonth(value, 1))}
      />
    </div>
  );
}
