import { ApiError } from '../../utils/ApiError.js';
import { round2 } from '../../utils/number.js';

const lineKey = (productId, packId) => `${productId}:${packId}`;

/**
 * Turns the quantities typed by the administrator into saved entry lines with points.
 *
 * Which points apply to a line:
 *  - a line that was already in the saved entry keeps the points it was saved with,
 *    unless refreshRates is true;
 *  - a new line (or any line when refreshRates is true) uses the product's current points;
 *  - a line whose product or pack has since been removed or deactivated keeps its saved points.
 *
 * Pure function: no database access, so it is easy to test.
 *
 * @param {object} args
 * @param {{productId: string, packId: string, quantity: number}[]} args.lines
 * @param {object[]} args.products       current products (plain objects, any active state)
 * @param {object[]} [args.previousItems] items of the entry being edited, if any
 * @param {boolean} [args.refreshRates]  recalculate existing lines with current points
 */
export function buildEntryItems({ lines, products, previousItems = [], refreshRates = false }) {
  const productOrder = new Map(products.map((product, index) => [String(product._id), index]));
  const productById = new Map(products.map((product) => [String(product._id), product]));
  const previousByKey = new Map(previousItems.map((item) => [lineKey(item.product, item.packId), item]));

  // The same product and pack sent twice is added together.
  const quantities = new Map();
  for (const line of lines) {
    const key = lineKey(line.productId, line.packId);
    quantities.set(key, (quantities.get(key) || 0) + Number(line.quantity || 0));
  }

  const items = [];
  for (const [key, quantity] of quantities) {
    if (quantity <= 0) continue;

    const [productId, packId] = key.split(':');
    const previous = previousByKey.get(key);
    const product = productById.get(productId);
    const pack = product?.packs?.find((p) => String(p._id) === packId);
    const currentIsUsable = Boolean(product && pack && product.isActive !== false && pack.isActive !== false);

    let source;
    if (previous && (!refreshRates || !currentIsUsable)) {
      source = {
        product: previous.product,
        productName: previous.productName,
        packId: previous.packId,
        packLabel: previous.packLabel,
        packSize: previous.packSize,
        unit: previous.unit,
        pointsPerPack: previous.pointsPerPack,
      };
    } else if (currentIsUsable) {
      source = {
        product: product._id,
        productName: product.name,
        packId: pack._id,
        packLabel: pack.label,
        packSize: pack.size,
        unit: product.unit,
        pointsPerPack: pack.points,
      };
    } else {
      throw ApiError.badRequest('A product or pack size in this entry is no longer available. Refresh the page and try again.');
    }

    items.push({ ...source, quantity, points: round2(quantity * source.pointsPerPack) });
  }

  // Keep lines in the same order as the product list, then by pack size.
  const orderOf = (item) => productOrder.get(String(item.product)) ?? Number.MAX_SAFE_INTEGER;
  items.sort((a, b) => orderOf(a) - orderOf(b) || a.packSize - b.packSize);

  return {
    items,
    totalPacks: items.reduce((sum, item) => sum + item.quantity, 0),
    totalPoints: round2(items.reduce((sum, item) => sum + item.points, 0)),
  };
}
