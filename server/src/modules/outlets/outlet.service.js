import { ApiError } from '../../utils/ApiError.js';
import { escapeRegex } from '../../utils/text.js';
import { Entry } from '../entries/entry.model.js';
import { Target } from '../targets/target.model.js';
import { Outlet } from './outlet.model.js';

export function listOutlets({ includeInactive = false } = {}) {
  const filter = includeInactive ? {} : { isActive: true };
  return Outlet.find(filter).sort({ name: 1 }).lean();
}

/** Rejects a name or short code that another outlet already uses (ignoring capitals). */
async function assertUnique(data, ignoreId) {
  const others = ignoreId ? { _id: { $ne: ignoreId } } : {};

  const sameName = await Outlet.exists({ ...others, name: new RegExp(`^${escapeRegex(data.name)}$`, 'i') });
  if (sameName) throw ApiError.conflict(`An outlet named "${data.name}" already exists.`);

  if (data.code) {
    const sameCode = await Outlet.exists({ ...others, code: data.code.toUpperCase() });
    if (sameCode) throw ApiError.conflict(`Another outlet already uses the code ${data.code.toUpperCase()}.`);
  }
}

export async function createOutlet(data) {
  await assertUnique(data);
  return Outlet.create({ ...data, code: data.code || undefined });
}

export async function updateOutlet(id, data) {
  const outlet = await Outlet.findById(id);
  if (!outlet) throw ApiError.notFound('Outlet not found.');
  await assertUnique(data, id);

  outlet.set({ ...data, code: data.code || undefined });
  await outlet.save();
  return outlet;
}

/**
 * Outlets that already have points on record cannot be deleted, because that would
 * leave past reports pointing at nothing. Deactivate them instead.
 */
export async function deleteOutlet(id) {
  const outlet = await Outlet.findById(id);
  if (!outlet) throw ApiError.notFound('Outlet not found.');

  const hasEntries = await Entry.exists({ outlet: id });
  if (hasEntries) {
    throw ApiError.conflict('This outlet has points on record, so it cannot be deleted. Deactivate it instead.');
  }

  await Target.deleteMany({ outlet: id });
  await outlet.deleteOne();
}
