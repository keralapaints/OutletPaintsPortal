import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../../middleware/validate.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { monthKey, nonNegativeNumber, objectId } from '../../utils/zodHelpers.js';
import * as targetService from './target.service.js';

const monthQuery = z.object({ month: monthKey });

const saveSchema = z.object({
  month: monthKey,
  targets: z
    .array(
      z.object({
        outletId: objectId,
        dailyTarget: nonNegativeNumber,
        monthlyTarget: nonNegativeNumber,
      })
    )
    .min(1),
});

const resetSchema = z.object({ month: monthKey, outletId: objectId });

const router = Router();

router.get(
  '/',
  validate(monthQuery, 'query'),
  asyncHandler(async (req, res) => {
    res.json(await targetService.listTargets(req.validated.query.month));
  })
);

router.put(
  '/',
  validate(saveSchema),
  asyncHandler(async (req, res) => {
    const { month, targets } = req.validated.body;
    res.json(await targetService.saveTargets(month, targets));
  })
);

router.post(
  '/reset',
  validate(resetSchema),
  asyncHandler(async (req, res) => {
    const { month, outletId } = req.validated.body;
    res.json(await targetService.resetTarget(month, outletId));
  })
);

export default router;
