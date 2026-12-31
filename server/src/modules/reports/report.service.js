import { env } from '../../config/env.js';
import { monthOf, todayKey } from '../../utils/dates.js';
import { Entry } from '../entries/entry.model.js';
import { Outlet } from '../outlets/outlet.model.js';
import { Product } from '../products/product.model.js';
import { getSettings } from '../settings/setting.service.js';
import { resolveTargets } from '../targets/target.service.js';
import { buildDailyReport, buildMonthlyReport } from './report.builder.js';

async function loadReferenceData(month) {
  const [outlets, products, settings] = await Promise.all([
    Outlet.find().sort({ name: 1 }).lean(),
    Product.find().sort({ sortOrder: 1, name: 1 }).lean(),
    getSettings(),
  ]);
  const targets = await resolveTargets(month, outlets);
  return { outlets, products, targets, pointValue: settings.pointValue, companyName: settings.companyName };
}

export async function getDailyReport(date) {
  const month = monthOf(date);
  const [entries, monthEntries, reference] = await Promise.all([
    Entry.find({ date }).lean(),
    // Only the totals are needed to add up each outlet's month so far.
    Entry.find({ month, date: { $lte: date } }).select('outlet totalPoints').lean(),
    loadReferenceData(month),
  ]);
  const { companyName, ...data } = reference;
  return { companyName, ...buildDailyReport({ date, entries, monthEntries, ...data }) };
}

export async function getMonthlyReport(month) {
  const [entries, reference] = await Promise.all([Entry.find({ month }).lean(), loadReferenceData(month)]);
  const { companyName, ...data } = reference;
  return { companyName, ...buildMonthlyReport({ month, entries, today: todayKey(env.timezone), ...data }) };
}
