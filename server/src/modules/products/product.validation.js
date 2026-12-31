import { z } from 'zod';
import { nonNegativeNumber, objectId } from '../../utils/zodHelpers.js';
import { UNITS } from './product.model.js';

const packSchema = z.object({
  _id: objectId.optional(),
  size: z.coerce.number().positive('Pack size must be more than 0').finite(),
  points: nonNegativeNumber,
  isActive: z.boolean().optional().default(true),
});

export const productSchema = z.object({
  name: z.string().trim().min(1, 'Enter the product name').max(80),
  unit: z.enum(UNITS).optional().default('L'),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Pick a colour')
    .optional()
    .default('#7A8B99'),
  sortOrder: z.coerce.number().int().min(0).optional().default(0),
  isActive: z.boolean().optional().default(true),
  packs: z.array(packSchema).min(1, 'Add at least one pack size'),
});

export const productListQuery = z.object({
  includeInactive: z.enum(['true', 'false']).optional(),
});
