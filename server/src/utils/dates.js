// Dates are stored as plain 'YYYY-MM-DD' strings and months as 'YYYY-MM'.
// A sales day is a calendar day at the outlet, so there is no time zone maths to get wrong.

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

export function isDateKey(value) {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export const isMonthKey = (value) => typeof value === 'string' && MONTH_RE.test(value);

/** Today's date key in the given IANA time zone, e.g. 'Asia/Kolkata'. */
export function todayKey(timeZone) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export const monthOf = (dateKey) => dateKey.slice(0, 7);

export function daysInMonth(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

/** Every date key in a month, in order. */
export function datesOfMonth(monthKey) {
  const total = daysInMonth(monthKey);
  return Array.from({ length: total }, (_, i) => `${monthKey}-${String(i + 1).padStart(2, '0')}`);
}
