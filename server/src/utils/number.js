/** Rounds to 2 decimals without the usual floating point drift (2.5 x 3 etc.). */
export const round2 = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;

/** Achievement percentage, or null when there is no target to compare against. */
export const percentOf = (achieved, target) => (target > 0 ? round2((achieved / target) * 100) : null);
