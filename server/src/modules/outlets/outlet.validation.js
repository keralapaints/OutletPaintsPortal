import { z } from 'zod';
import { nonNegativeNumber } from '../../utils/zodHelpers.js';

export const outletSchema = z.object({
  name: z.string().trim().min(1, 'Enter the outlet name').max(80),
  code: z.string().trim().max(20).optional().default(''),
  location: z.string().trim().max(120).optional().default(''),
  contactPerson: z.string().trim().max(80).optional().default(''),
  phone: z.string().trim().max(20).optional().default(''),
  dailyTarget: nonNegativeNumber.optional().default(0),
  monthlyTarget: nonNegativeNumber.optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export const outletListQuery = z.object({
  includeInactive: z.enum(['true', 'false']).optional(),
});
