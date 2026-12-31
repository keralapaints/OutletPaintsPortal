import { asyncHandler } from '../../utils/asyncHandler.js';
import * as entryService from './entry.service.js';

export const lookup = asyncHandler(async (req, res) => {
  res.json({ entry: await entryService.findEntry(req.validated.query) });
});

export const save = asyncHandler(async (req, res) => {
  const { entry, created } = await entryService.saveEntry(req.validated.body, req.user);
  res.status(created ? 201 : 200).json({ entry });
});

export const remove = asyncHandler(async (req, res) => {
  await entryService.deleteEntry(req.validated.params.id);
  res.json({ message: 'Entry deleted.' });
});
