const pointFormat = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });
const wholeFormat = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const percentFormat = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 });

/** 1,250.5 */
export const formatPoints = (value) => pointFormat.format(value ?? 0);

/** ₹1,87,500 */
export const formatMoney = (value) => `₹${wholeFormat.format(value ?? 0)}`;

/** 86.7%, or a dash when there is no target to compare with */
export const formatPercent = (value) => (value == null ? '–' : `${percentFormat.format(value)}%`);

/** Colour tone for an achievement percentage. */
export function toneFor(achievement) {
  if (achievement == null) return 'neutral';
  if (achievement >= 100) return 'good';
  if (achievement >= 70) return 'warn';
  return 'bad';
}

/** Joins class names, skipping falsy ones. */
export const cx = (...names) => names.filter(Boolean).join(' ');

/** Rounds to 2 decimals, matching the server. */
export const round2 = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;
