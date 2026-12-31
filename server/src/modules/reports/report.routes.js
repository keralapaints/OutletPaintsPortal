import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../../middleware/validate.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { dateKey, monthKey } from '../../utils/zodHelpers.js';
import * as reportService from './report.service.js';

const router = Router();

router.get(
  '/daily',
  validate(z.object({ date: dateKey }), 'query'),
  asyncHandler(async (req, res) => {
    res.json(await reportService.getDailyReport(req.validated.query.date));
  })
);

router.get(
  '/monthly',
  validate(z.object({ month: monthKey }), 'query'),
  asyncHandler(async (req, res) => {
    res.json(await reportService.getMonthlyReport(req.validated.query.month));
  })
);

export default router;
