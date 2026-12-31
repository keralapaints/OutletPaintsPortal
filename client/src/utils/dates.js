// Dates travel as 'YYYY-MM-DD' strings and months as 'YYYY-MM', matching the API.

const pad = (value) => String(value).padStart(2, '0');

export const toDateKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const todayKey = () => toDateKey(new Date());

export const isDateKey = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value || '') && !Number.isNaN(parseDateKey(value).getTime());

export const isMonthKey = (value) => /^\d{4}-(0[1-9]|1[0-2])$/.test(value || '');

export function parseDateKey(key) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function shiftDate(key, days) {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

export const monthOf = (dateKey) => dateKey.slice(0, 7);

export function shiftMonth(monthKey, months) {
  const [year, month] = monthKey.split('-').map(Number);
  const date = new Date(year, month - 1 + months, 1);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}

const dateFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const longDateFormat = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const weekdayFormat = new Intl.DateTimeFormat('en-IN', { weekday: 'short' });
const monthFormat = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' });
const monthNameFormat = new Intl.DateTimeFormat('en-IN', { month: 'long' });

/** 30 Dec 2026 */
export const formatDate = (key) => dateFormat.format(parseDateKey(key));

/** Wednesday, 30 December 2026 */
export const formatLongDate = (key) => longDateFormat.format(parseDateKey(key));

/** Wed */
export const formatWeekday = (key) => weekdayFormat.format(parseDateKey(key));

/** December 2026 */
export const formatMonth = (monthKey) => monthFormat.format(parseDateKey(`${monthKey}-01`));

/** December */
export const formatMonthName = (monthKey) => monthNameFormat.format(parseDateKey(`${monthKey}-01`));

export const MONTH_NAMES = Array.from({ length: 12 }, (_, index) =>
  new Intl.DateTimeFormat('en-IN', { month: 'long' }).format(new Date(2024, index, 1))
);
