// Points maths for the entry form. The server recalculates everything on save;
// this mirrors it so the administrator sees the total while typing.

import { round2 } from '../../utils/format.js';

export const lineKey = (productId, packId) => `${productId}:${packId}`;

/**
 * Builds the form's groups: one per product, each with a row per pack size.
 *
 * Each row carries both the product's current points and, if this line was already
 * saved, the points it was saved with. Lines saved earlier whose product or pack is
 * no longer in the list are kept in a separate "retired" group so nothing disappears.
 */
export function buildGroups(products, entry) {
  const savedByKey = new Map((entry?.items || []).map((item) => [lineKey(item.product, item.packId), item]));
  const matched = new Set();
  const groups = [];

  for (const product of products) {
    if (product.isActive === false) continue;

    const rows = product.packs
      .filter((pack) => pack.isActive !== false)
      .map((pack) => {
        const key = lineKey(product._id, pack._id);
        const saved = savedByKey.get(key);
        if (saved) matched.add(key);
        return {
          key,
          productId: product._id,
          packId: pack._id,
          label: pack.label,
          currentPoints: pack.points,
          savedPoints: saved ? saved.pointsPerPack : null,
          quantity: saved ? saved.quantity : 0,
        };
      });

    if (rows.length) {
      groups.push({ productId: product._id, name: product.name, color: product.color, rows, retired: false });
    }
  }

  const retired = new Map();
  for (const [key, item] of savedByKey) {
    if (matched.has(key)) continue;
    const productId = String(item.product);
    if (!retired.has(productId)) {
      retired.set(productId, { productId: `retired-${productId}`, name: item.productName, color: '#9AA7A5', rows: [], retired: true });
    }
    retired.get(productId).rows.push({
      key,
      productId,
      packId: item.packId,
      label: item.packLabel,
      currentPoints: null,
      savedPoints: item.pointsPerPack,
      quantity: item.quantity,
    });
  }

  return [...groups, ...retired.values()];
}

/** Starting quantities for the form inputs, as strings ('' means zero). */
export function initialQuantities(groups) {
  const quantities = {};
  for (const group of groups) {
    for (const row of group.rows) quantities[row.key] = row.quantity ? String(row.quantity) : '';
  }
  return quantities;
}

/** True when a saved line's points differ from the product's points today. */
export function hasOutdatedRates(groups) {
  return groups.some((group) =>
    group.rows.some((row) => row.savedPoints != null && row.currentPoints != null && row.savedPoints !== row.currentPoints)
  );
}

/** The points that apply to one pack of this row. */
export function rateOf(row, refreshRates) {
  const useSaved = row.savedPoints != null && !(refreshRates && row.currentPoints != null);
  return useSaved ? row.savedPoints : row.currentPoints;
}

export const quantityOf = (quantities, key) => Number.parseInt(quantities[key], 10) || 0;

export function computeTotals(groups, quantities, refreshRates) {
  let totalPoints = 0;
  let totalPacks = 0;
  const pointsByGroup = {};

  for (const group of groups) {
    let groupPoints = 0;
    for (const row of group.rows) {
      const quantity = quantityOf(quantities, row.key);
      totalPacks += quantity;
      groupPoints += round2(quantity * rateOf(row, refreshRates));
    }
    pointsByGroup[group.productId] = round2(groupPoints);
    totalPoints += groupPoints;
  }

  return { totalPoints: round2(totalPoints), totalPacks, pointsByGroup };
}

/** The lines to send to the server: only rows with a quantity. */
export function toLines(groups, quantities) {
  const lines = [];
  for (const group of groups) {
    for (const row of group.rows) {
      const quantity = quantityOf(quantities, row.key);
      if (quantity > 0) lines.push({ productId: row.productId, packId: row.packId, quantity });
    }
  }
  return lines;
}
