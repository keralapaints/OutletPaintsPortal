import { asyncHandler } from '../../utils/asyncHandler.js';
import * as outletService from './outlet.service.js';

export const list = asyncHandler(async (req, res) => {
  const includeInactive = req.validated.query.includeInactive === 'true';
  res.json(await outletService.listOutlets({ includeInactive }));
});

export const create = asyncHandler(async (req, res) => {
  res.status(201).json(await outletService.createOutlet(req.validated.body));
});

export const update = asyncHandler(async (req, res) => {
  res.json(await outletService.updateOutlet(req.validated.params.id, req.validated.body));
});

export const remove = asyncHandler(async (req, res) => {
  await outletService.deleteOutlet(req.validated.params.id);
  res.json({ message: 'Outlet deleted.' });
});
