import { env } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';
import { monthOf, todayKey } from '../../utils/dates.js';
import { Outlet } from '../outlets/outlet.model.js';
import { Product } from '../products/product.model.js';
import { getSettings } from '../settings/setting.service.js';
import { buildEntryItems } from './entry.calculator.js';
import { Entry } from './entry.model.js';

/** The saved entry for one outlet on one day, or null when nothing was submitted. */
export function findEntry({ outletId, date }) {
  return Entry.findOne({ outlet: outletId, date }).lean();
}

/**
 * Creates or updates an outlet's points for a day.
 * There is only ever one entry per outlet per day, so saving again updates it.
 */
export async function saveEntry({ outletId, date, lines, notes, refreshRates }, user) {
  if (date > todayKey(env.timezone)) {
    throw ApiError.badRequest('Points cannot be entered for a future date.');
  }

  const [outlet, products, settings, existing] = await Promise.all([
    Outlet.findById(outletId).lean(),
    Product.find().sort({ sortOrder: 1, name: 1 }).lean(),
    getSettings(),
    Entry.findOne({ outlet: outletId, date }),
  ]);

  if (!outlet) throw ApiError.notFound('Outlet not found.');
  if (!existing && !outlet.isActive) {
    throw ApiError.badRequest('This outlet is deactivated. Activate it before entering points.');
  }

  const built = buildEntryItems({
    lines,
    products,
    previousItems: existing ? existing.toObject().items : [],
    refreshRates,
  });

  const entry = existing || new Entry({ outlet: outletId, date, month: monthOf(date) });
  entry.items = built.items;
  entry.totalPacks = built.totalPacks;
  entry.totalPoints = built.totalPoints;
  entry.notes = notes;
  entry.submittedBy = user._id;
  if (!existing || refreshRates) entry.pointValue = settings.pointValue;

  try {
    await entry.save();
  } catch (err) {
    // Two saves for the same outlet and day at the same moment.
    if (err?.code === 11000) {
      throw ApiError.conflict('Points for this outlet and date were just saved from another window. Refresh and try again.');
    }
    throw err;
  }

  return { entry: entry.toObject(), created: !existing };
}

export async function deleteEntry(id) {
  const entry = await Entry.findById(id);
  if (!entry) throw ApiError.notFound('Entry not found.');
  await entry.deleteOne();
}
