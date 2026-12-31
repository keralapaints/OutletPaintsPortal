import { z } from 'zod';
import { dateKey, objectId } from '../../utils/zodHelpers.js';

const lineSchema = z.object({
  productId: objectId,
  packId: objectId,
  quantity: z.coerce
    .number()
    .int('Quantity must be a whole number')
    .min(0, 'Quantity cannot be negative')
    .max(100000, 'Quantity looks too large'),
});

export const saveEntrySchema = z.object({
  outletId: objectId,
  date: dateKey,
  lines: z.array(lineSchema).max(500),
  notes: z.string().trim().max(500).optional().default(''),
  refreshRates: z.boolean().optional().default(false),
});

export const lookupQuery = z.object({
  outletId: objectId,
  date: dateKey,
});
