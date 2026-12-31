import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildEntryItems } from '../src/modules/entries/entry.calculator.js';
import { DEFAULT_PRODUCTS } from '../src/modules/products/product.defaults.js';

// Give the default products predictable ids: product n -> "p<n>", its packs -> "p<n>k<m>".
const products = DEFAULT_PRODUCTS.map((product, i) => ({
  ...product,
  _id: `p${i}`,
  isActive: true,
  packs: product.packs.map((pack, j) => ({ ...pack, _id: `p${i}k${j}`, label: `${pack.size} ${product.unit}`, isActive: true })),
}));

const find = (name) => products.find((product) => product.name === name);
const line = (name, size, quantity) => {
  const product = find(name);
  const pack = product.packs.find((p) => p.size === size);
  return { productId: product._id, packId: pack._id, quantity };
};

test('points match the handwritten sheet for one pack of each product', () => {
  const expected = [
    ['Smart Shine', 1, 1],
    ['Smart Shine', 20, 20],
    ['Silver Interior', 1, 2],
    ['Silver Exterior', 20, 40],
    ['Gold Interior', 1, 2.5],
    ['Gold Exterior', 20, 50],
    ['Bhadram Interior', 1, 3],
    ['Bhadram Exterior', 20, 60],
    ['Cool Coat', 1, 2.5],
    ['Cool Coat', 20, 50],
    ['Aqua Seal', 15, 20],
    ['Aqua Seal', 3, 4],
  ];

  for (const [name, size, points] of expected) {
    const result = buildEntryItems({ lines: [line(name, size, 1)], products });
    assert.equal(result.totalPoints, points, `${name} ${size}`);
  }
});

test('adds up a mixed day of sales', () => {
  const result = buildEntryItems({
    products,
    lines: [
      line('Gold Interior', 1, 3), // 7.5
      line('Gold Exterior', 20, 2), // 100
      line('Bhadram Interior', 20, 1), // 60
      line('Aqua Seal', 3, 5), // 20
      line('Smart Shine', 1, 0), // ignored
    ],
  });

  assert.equal(result.items.length, 4);
  assert.equal(result.totalPacks, 11);
  assert.equal(result.totalPoints, 187.5);
});

test('a day with no sales is still a valid entry', () => {
  const result = buildEntryItems({ lines: [], products });
  assert.deepEqual(result, { items: [], totalPacks: 0, totalPoints: 0 });
});

test('the same product and pack sent twice is added together', () => {
  const result = buildEntryItems({ products, lines: [line('Silver Interior', 1, 2), line('Silver Interior', 1, 3)] });
  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].quantity, 5);
  assert.equal(result.totalPoints, 10);
});

test('editing an entry keeps the points it was saved with after a product changes', () => {
  const original = buildEntryItems({ products, lines: [line('Gold Interior', 1, 4)] });
  assert.equal(original.totalPoints, 10);

  // Administrator raises Gold Interior 1 L from 2.5 to 3 points.
  const changed = products.map((product) =>
    product.name === 'Gold Interior'
      ? { ...product, packs: product.packs.map((pack) => (pack.size === 1 ? { ...pack, points: 3 } : pack)) }
      : product
  );

  const edited = buildEntryItems({
    products: changed,
    previousItems: original.items,
    lines: [line('Gold Interior', 1, 6), line('Gold Interior', 20, 1)],
  });
  const oneLitre = edited.items.find((item) => item.packSize === 1);
  assert.equal(oneLitre.pointsPerPack, 2.5, 'existing line keeps its saved points');
  assert.equal(edited.totalPoints, 6 * 2.5 + 50);

  const refreshed = buildEntryItems({
    products: changed,
    previousItems: original.items,
    refreshRates: true,
    lines: [line('Gold Interior', 1, 6)],
  });
  assert.equal(refreshed.items[0].pointsPerPack, 3, 'refreshRates applies the current points');
  assert.equal(refreshed.totalPoints, 18);
});

test('a deactivated product can stay on an old entry but cannot be added to a new one', () => {
  const original = buildEntryItems({ products, lines: [line('Cool Coat', 20, 2)] });
  const deactivated = products.map((product) => (product.name === 'Cool Coat' ? { ...product, isActive: false } : product));

  const edited = buildEntryItems({
    products: deactivated,
    previousItems: original.items,
    refreshRates: true,
    lines: [line('Cool Coat', 20, 3)],
  });
  assert.equal(edited.totalPoints, 150);

  assert.throws(() => buildEntryItems({ products: deactivated, lines: [line('Cool Coat', 20, 1)] }), /no longer available/);
});

test('lines are ordered like the product list, smallest pack first', () => {
  const result = buildEntryItems({
    products,
    lines: [line('Aqua Seal', 15, 1), line('Aqua Seal', 3, 1), line('Smart Shine', 20, 1), line('Smart Shine', 1, 1)],
  });
  assert.deepEqual(
    result.items.map((item) => `${item.productName} ${item.packLabel}`),
    ['Smart Shine 1 L', 'Smart Shine 20 L', 'Aqua Seal 3 Kg', 'Aqua Seal 15 Kg']
  );
});
