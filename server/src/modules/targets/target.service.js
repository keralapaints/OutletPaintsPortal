import { ApiError } from '../../utils/ApiError.js';
import { Outlet } from '../outlets/outlet.model.js';
import { Target } from './target.model.js';

/**
 * Works out the targets that apply to each outlet for a month.
 * Returns a plain object keyed by outlet id:
 *   { [outletId]: { dailyTarget, monthlyTarget, source: 'month' | 'default' } }
 */
export async function resolveTargets(month, outlets) {
  const ids = outlets.map((outlet) => outlet._id);
  const overrides = await Target.find({ month, outlet: { $in: ids } }).lean();
  const overrideByOutlet = new Map(overrides.map((target) => [String(target.outlet), target]));

  const resolved = {};
  for (const outlet of outlets) {
    const id = String(outlet._id);
    const override = overrideByOutlet.get(id);
    resolved[id] = override
      ? { dailyTarget: override.dailyTarget, monthlyTarget: override.monthlyTarget, source: 'month' }
      : { dailyTarget: outlet.dailyTarget || 0, monthlyTarget: outlet.monthlyTarget || 0, source: 'default' };
  }
  return resolved;
}

/** Targets for every active outlet in a month, ready for the Targets page. */
export async function listTargets(month) {
  const outlets = await Outlet.find({ isActive: true }).sort({ name: 1 }).lean();
  const resolved = await resolveTargets(month, outlets);

  return outlets.map((outlet) => ({
    outletId: String(outlet._id),
    name: outlet.name,
    code: outlet.code || '',
    defaultDailyTarget: outlet.dailyTarget || 0,
    defaultMonthlyTarget: outlet.monthlyTarget || 0,
    ...resolved[String(outlet._id)],
  }));
}

/** Saves month-specific targets for the outlets given. */
export async function saveTargets(month, targets) {
  const ids = targets.map((target) => target.outletId);
  const found = await Outlet.countDocuments({ _id: { $in: ids } });
  if (found !== new Set(ids).size) throw ApiError.badRequest('One of the outlets no longer exists. Refresh and try again.');

  for (const target of targets) {
    // eslint-disable-next-line no-await-in-loop
    await Target.findOneAndUpdate(
      { outlet: target.outletId, month },
      { $set: { dailyTarget: target.dailyTarget, monthlyTarget: target.monthlyTarget } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }
  return listTargets(month);
}

/** Removes a month-specific target so the outlet goes back to its default. */
export async function resetTarget(month, outletId) {
  await Target.deleteOne({ outlet: outletId, month });
  return listTargets(month);
}
