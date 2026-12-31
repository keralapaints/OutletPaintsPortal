import { shiftDate, todayKey } from '../../utils/dates.js';
import Button from './Button.jsx';

/** Pick a day, or step one day back or forward. Future days are not selectable. */
export default function DateStepper({ value, onChange }) {
  const today = todayKey();
  return (
    <div className="stepper no-print">
      <Button variant="ghost" size="sm" icon="left" aria-label="Previous day" onClick={() => onChange(shiftDate(value, -1))} />
      <input
        className="input stepper__input"
        type="date"
        aria-label="Date"
        value={value}
        max={today}
        onChange={(event) => {
          const next = event.target.value;
          if (next && next <= today) onChange(next);
        }}
      />
      <Button
        variant="ghost"
        size="sm"
        icon="right"
        aria-label="Next day"
        disabled={value >= today}
        onClick={() => onChange(shiftDate(value, 1))}
      />
      {value !== today && (
        <Button size="sm" onClick={() => onChange(today)}>
          Today
        </Button>
      )}
    </div>
  );
}
