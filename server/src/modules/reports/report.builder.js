// Pure functions that turn saved entries into the day-wise and month-wise reports.
// They take plain objects and touch no database, which keeps the report maths testable.

import { datesOfMonth, monthOf } from '../../utils/dates.js';
import { percentOf, round2 } from '../../utils/number.js';

const FALLBACK_COLOR = '#7A8B99';
const NO_TARGET = { dailyTarget: 0, monthlyTarget: 0, source: 'default' };

const sum = (list, pick) => round2(list.reduce((total, item) => total + (pick(item) || 0), 0));

/**
 * Product-wise totals across a set of entries.
 * Active products are always listed (with zeros) so report columns stay stable from day
 * to day; inactive or deleted products appear only when they were actually sold.
 */
function summariseProducts(entries, products) {
  const order = new Map(products.map((product, index) => [String(product._id), index]));
  const summary = new Map();

  for (const product of products) {
    if (product.isActive === false) continue;
    summary.set(String(product._id), {
      productId: String(product._id),
      name: product.name,
      color: product.color || FALLBACK_COLOR,
      unit: product.unit,
      quantity: 0,
      points: 0,
      packs: new Map(),
    });
  }

  const productById = new Map(products.map((product) => [String(product._id), product]));

  for (const entry of entries) {
    for (const item of entry.items || []) {
      const productId = String(item.product);
      let row = summary.get(productId);
      if (!row) {
        const current = productById.get(productId);
        row = {
          productId,
          name: current?.name || item.productName,
          color: current?.color || FALLBACK_COLOR,
          unit: item.unit,
          quantity: 0,
          points: 0,
          packs: new Map(),
        };
        summary.set(productId, row);
      }

      row.quantity += item.quantity;
      row.points = round2(row.points + item.points);

      const packId = String(item.packId);
      const pack = row.packs.get(packId) || { packId, label: item.packLabel, size: item.packSize, quantity: 0, points: 0 };
      pack.quantity += item.quantity;
      pack.points = round2(pack.points + item.points);
      row.packs.set(packId, pack);
    }
  }

  const orderOf = (row) => order.get(row.productId) ?? Number.MAX_SAFE_INTEGER;
  return [...summary.values()]
    .sort((a, b) => orderOf(a) - orderOf(b) || a.name.localeCompare(b.name))
    .map((row) => ({ ...row, packs: [...row.packs.values()].sort((a, b) => a.size - b.size) }));
}

/** Points and quantity per product inside a single entry, keyed by product id. */
function productBreakdown(entry) {
  const breakdown = {};
  for (const item of entry?.items || []) {
    const productId = String(item.product);
    const cell = breakdown[productId] || { quantity: 0, points: 0 };
    cell.quantity += item.quantity;
    cell.points = round2(cell.points + item.points);
    breakdown[productId] = cell;
  }
  return breakdown;
}

const entryValue = (entry, fallbackPointValue) =>
  round2(entry.totalPoints * (entry.pointValue ?? fallbackPointValue));

/**
 * Day-wise report: every outlet's points for one date, plus where the outlet stands
 * for the month so far (total up to that date, monthly target, balance still to go).
 *
 * @param {object} args
 * @param {string} args.date            'YYYY-MM-DD'
 * @param {object[]} args.entries       entries saved for that date
 * @param {object[]} [args.monthEntries] entries of the same month up to and including that date
 * @param {object[]} args.outlets       all outlets
 * @param {object[]} args.products      all products, in display order
 * @param {object} args.targets         resolved targets keyed by outlet id
 * @param {number} args.pointValue      current rupee value of a point
 */
export function buildDailyReport({ date, entries, monthEntries = [], outlets, products, targets, pointValue }) {
  const entryByOutlet = new Map(entries.map((entry) => [String(entry.outlet), entry]));

  const monthPointsByOutlet = new Map();
  for (const entry of monthEntries) {
    const outletId = String(entry.outlet);
    monthPointsByOutlet.set(outletId, round2((monthPointsByOutlet.get(outletId) || 0) + entry.totalPoints));
  }

  // Deactivated outlets are shown only if they have points on this date.
  const visibleOutlets = outlets.filter((outlet) => outlet.isActive || entryByOutlet.has(String(outlet._id)));

  const rows = visibleOutlets.map((outlet) => {
    const outletId = String(outlet._id);
    const entry = entryByOutlet.get(outletId);
    const target = targets[outletId] || NO_TARGET;
    const totalPoints = entry ? entry.totalPoints : 0;
    const monthPoints = monthPointsByOutlet.get(outletId) || 0;

    return {
      outletId,
      name: outlet.name,
      code: outlet.code || '',
      isActive: outlet.isActive,
      submitted: Boolean(entry),
      entryId: entry ? String(entry._id) : null,
      submittedAt: entry?.updatedAt || null,
      notes: entry?.notes || '',
      totalPacks: entry?.totalPacks || 0,
      totalPoints,
      dailyTarget: target.dailyTarget,
      achievement: percentOf(totalPoints, target.dailyTarget),
      variance: round2(totalPoints - target.dailyTarget),
      value: entry ? entryValue(entry, pointValue) : 0,
      byProduct: productBreakdown(entry),
      // Month so far, up to and including this date.
      monthPoints,
      monthlyTarget: target.monthlyTarget,
      monthBalance: round2(Math.max(0, target.monthlyTarget - monthPoints)),
      monthAchievement: percentOf(monthPoints, target.monthlyTarget),
    };
  });

  const totalPoints = sum(rows, (row) => row.totalPoints);
  const dailyTarget = sum(rows, (row) => row.dailyTarget);
  const submittedCount = rows.filter((row) => row.submitted).length;
  const monthPoints = sum(rows, (row) => row.monthPoints);
  const monthlyTarget = sum(rows, (row) => row.monthlyTarget);

  return {
    date,
    month: monthOf(date),
    pointValue,
    outlets: rows,
    products: summariseProducts(entries, products),
    totals: {
      outletCount: rows.length,
      submittedCount,
      pendingCount: rows.length - submittedCount,
      totalPacks: sum(rows, (row) => row.totalPacks),
      totalPoints,
      dailyTarget,
      achievement: percentOf(totalPoints, dailyTarget),
      variance: round2(totalPoints - dailyTarget),
      value: sum(rows, (row) => row.value),
    },
    // All outlets together for the month so far, measured against the combined target.
    monthTotals: {
      points: monthPoints,
      target: monthlyTarget,
      balance: round2(Math.max(0, monthlyTarget - monthPoints)),
      achievement: percentOf(monthPoints, monthlyTarget),
    },
  };
}

/**
 * Month-wise report: each outlet's total against its monthly target, a day-by-day
 * breakdown, and product-wise totals.
 *
 * @param {object} args
 * @param {string} args.month           'YYYY-MM'
 * @param {object[]} args.entries       entries saved in that month
 * @param {object[]} args.outlets       all outlets
 * @param {object[]} args.products      all products, in display order
 * @param {object} args.targets         resolved targets keyed by outlet id
 * @param {number} args.pointValue      current rupee value of a point
 * @param {string} args.today           today's date key, used for "days left" maths
 */
export function buildMonthlyReport({ month, entries, outlets, products, targets, pointValue, today }) {
  const dates = datesOfMonth(month);
  const currentMonth = monthOf(today);

  let elapsedDays = 0;
  if (month < currentMonth) elapsedDays = dates.length;
  else if (month === currentMonth) elapsedDays = Number(today.slice(8));
  const remainingDays = dates.length - elapsedDays;

  const entriesByOutlet = new Map();
  const entriesByDate = new Map();
  for (const entry of entries) {
    const outletId = String(entry.outlet);
    if (!entriesByOutlet.has(outletId)) entriesByOutlet.set(outletId, []);
    entriesByOutlet.get(outletId).push(entry);

    if (!entriesByDate.has(entry.date)) entriesByDate.set(entry.date, []);
    entriesByDate.get(entry.date).push(entry);
  }

  const visibleOutlets = outlets.filter((outlet) => outlet.isActive || entriesByOutlet.has(String(outlet._id)));

  const rows = visibleOutlets.map((outlet) => {
    const outletId = String(outlet._id);
    const outletEntries = entriesByOutlet.get(outletId) || [];
    const target = targets[outletId] || NO_TARGET;

    const totalPoints = sum(outletEntries, (entry) => entry.totalPoints);
    const daysSubmitted = outletEntries.length;
    const balance = round2(Math.max(0, target.monthlyTarget - totalPoints));
    const best = outletEntries.reduce((top, entry) => (!top || entry.totalPoints > top.totalPoints ? entry : top), null);

    return {
      outletId,
      name: outlet.name,
      code: outlet.code || '',
      isActive: outlet.isActive,
      daysSubmitted,
      totalPacks: sum(outletEntries, (entry) => entry.totalPacks),
      totalPoints,
      averagePerDay: daysSubmitted ? round2(totalPoints / daysSubmitted) : 0,
      bestDay: best ? { date: best.date, points: best.totalPoints } : null,
      dailyTarget: target.dailyTarget,
      monthlyTarget: target.monthlyTarget,
      achievement: percentOf(totalPoints, target.monthlyTarget),
      balance,
      // Points needed on each remaining day to still reach the month's target.
      requiredPerDay: balance > 0 && remainingDays > 0 ? round2(balance / remainingDays) : null,
      value: sum(outletEntries, (entry) => entryValue(entry, pointValue)),
    };
  });

  const dailyTargetTotal = sum(rows, (row) => row.dailyTarget);

  const days = dates.map((date) => {
    const dayEntries = entriesByDate.get(date) || [];
    const byOutlet = {};
    for (const entry of dayEntries) byOutlet[String(entry.outlet)] = entry.totalPoints;
    const totalPoints = sum(dayEntries, (entry) => entry.totalPoints);

    return {
      date,
      isFuture: date > today,
      submittedCount: dayEntries.length,
      totalPoints,
      dailyTarget: dailyTargetTotal,
      achievement: percentOf(totalPoints, dailyTargetTotal),
      byOutlet,
    };
  });

  const totalPoints = sum(rows, (row) => row.totalPoints);
  const monthlyTarget = sum(rows, (row) => row.monthlyTarget);
  const balance = round2(Math.max(0, monthlyTarget - totalPoints));
  const daysWithEntries = days.filter((day) => day.submittedCount > 0).length;

  return {
    month,
    pointValue,
    daysInMonth: dates.length,
    elapsedDays,
    remainingDays,
    outlets: rows,
    days,
    products: summariseProducts(entries, products),
    totals: {
      outletCount: rows.length,
      daysWithEntries,
      totalPacks: sum(rows, (row) => row.totalPacks),
      totalPoints,
      averagePerDay: daysWithEntries ? round2(totalPoints / daysWithEntries) : 0,
      dailyTarget: dailyTargetTotal,
      monthlyTarget,
      achievement: percentOf(totalPoints, monthlyTarget),
      balance,
      requiredPerDay: balance > 0 && remainingDays > 0 ? round2(balance / remainingDays) : null,
      value: sum(rows, (row) => row.value),
    },
  };
}
