import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../../middleware/validate.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { nonNegativeNumber } from '../../utils/zodHelpers.js';
import * as settingService from './setting.service.js';

const settingSchema = z.object({
  companyName: z.string().trim().min(1, 'Enter the company name').max(80),
  pointValue: nonNegativeNumber,
});

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    res.json(await settingService.getSettings());
  })
);

router.put(
  '/',
  validate(settingSchema),
  asyncHandler(async (req, res) => {
    res.json(await settingService.updateSettings(req.validated.body));
  })
);

export default router;
