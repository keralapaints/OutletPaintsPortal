import { z } from 'zod';
import { isDateKey, isMonthKey } from './dates.js';

export const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');

export const dateKey = z.string().refine(isDateKey, 'Use a date in YYYY-MM-DD format');

export const monthKey = z.string().refine(isMonthKey, 'Use a month in YYYY-MM format');

/** A number that may arrive as a string from a form, never negative. */
export const nonNegativeNumber = z.coerce.number().min(0, 'Cannot be negative').finite();

export const idParam = z.object({ id: objectId });
