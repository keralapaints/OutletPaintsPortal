import { ApiError } from '../../utils/ApiError.js';
import { escapeRegex } from '../../utils/text.js';
import { Entry } from '../entries/entry.model.js';
import { Product } from './product.model.js';
import { DEFAULT_PRODUCTS } from './product.defaults.js';

const formatSize = (size) => String(Number(size));

/**
 * Builds each pack label from its size and unit ("20 L"), rejects two packs of the
 * same size, and keeps packs ordered smallest first.
 */
function normalisePacks(packs, unit) {
  const seen = new Set();
  return packs
    .map((pack) => {
      const sizeKey = formatSize(pack.size);
      if (seen.has(sizeKey)) {
        throw ApiError.badRequest(`The ${sizeKey} ${unit} pack is listed twice.`);
      }
      seen.add(sizeKey);
      return { ...pack, label: `${sizeKey} ${unit}` };
    })
    .sort((a, b) => a.size - b.size);
}

/** Rejects a name that another product already uses (ignoring capitals). */
async function assertUniqueName(name, ignoreId) {
  const others = ignoreId ? { _id: { $ne: ignoreId } } : {};
  const taken = await Product.exists({ ...others, name: new RegExp(`^${escapeRegex(name)}$`, 'i') });
  if (taken) throw ApiError.conflict(`A product named "${name}" already exists.`);
}

export function listProducts({ includeInactive = false } = {}) {
  const filter = includeInactive ? {} : { isActive: true };
  return Product.find(filter).sort({ sortOrder: 1, name: 1 }).lean();
}

export async function createProduct(data) {
  await assertUniqueName(data.name);
  return Product.create({ ...data, packs: normalisePacks(data.packs, data.unit) });
}

/**
 * Updates a product and its points. Entries that were already submitted keep the
 * points they were saved with, so changing points here never rewrites past reports.
 */
export async function updateProduct(id, data) {
  const product = await Product.findById(id);
  if (!product) throw ApiError.notFound('Product not found.');
  await assertUniqueName(data.name, id);

  product.set({ ...data, packs: normalisePacks(data.packs, data.unit) });
  await product.save();
  return product;
}

export async function deleteProduct(id) {
  const product = await Product.findById(id);
  if (!product) throw ApiError.notFound('Product not found.');

  const isUsed = await Entry.exists({ 'items.product': id });
  if (isUsed) {
    throw ApiError.conflict('This product appears in submitted points, so it cannot be deleted. Deactivate it instead.');
  }

  await product.deleteOne();
}

/** Loads the starting product list when the collection is empty. */
export async function ensureDefaultProducts() {
  const count = await Product.countDocuments();
  if (count > 0) return 0;

  const docs = DEFAULT_PRODUCTS.map((product, index) => ({
    ...product,
    sortOrder: (index + 1) * 10,
    packs: normalisePacks(product.packs, product.unit),
  }));
  await Product.insertMany(docs);
  console.log(`Loaded ${docs.length} default products.`);
  return docs.length;
}
