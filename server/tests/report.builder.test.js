import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildDailyReport, buildMonthlyReport } from '../src/modules/reports/report.builder.js';

const products = [
  { _id: 'gold', name: 'Gold Interior', unit: 'L', color: '#E0B32E', isActive: true },
  { _id: 'bhadram', name: 'Bhadram Interior', unit: 'L', color: '#C24A3A', isActive: true },
  { _id: 'old', name: 'Discontinued', unit: 'L', color: '#000000', isActive: false },
];

const outlets = [
  { _id: 'a', name: 'Outlet A', code: 'A', isActive: true },
  { _id: 'b', name: 'Outlet B', code: 'B', isActive: true },
  { _id: 'c', name: 'Closed Outlet', code: 'C', isActive: false },
];

const targets = {
  a: { dailyTarget: 100, monthlyTarget: 2000, source: 'month' },
  b: { dailyTarget: 50, monthlyTarget: 1000, source: 'default' },
  c: { dailyTarget: 0, monthlyTarget: 0, source: 'default' },
};

const item = (product, packSize, quantity, pointsPerPack) => ({
  product,
  productName: products.find((p) => p._id === product).name,
  packId: `${product}-${packSize}`,
  packLabel: `${packSize} L`,
  packSize,
  unit: 'L',
  quantity,
  pointsPerPack,
  points: quantity * pointsPerPack,
});

const entry = (outlet, date, items, pointValue = 150) => ({
  _id: `${outlet}-${date}`,
  outlet,
  date,
  month: date.slice(0, 7),
  items,
  totalPacks: items.reduce((s, i) => s + i.quantity, 0),
  totalPoints: items.reduce((s, i) => s + i.points, 0),
  pointValue,
});

test('daily report compares each outlet with its daily target', () => {
  const entries = [entry('a', '2026-12-30', [item('gold', 20, 2, 50), item('bhadram', 1, 10, 3)])]; // 130 points
  const report = buildDailyReport({ date: '2026-12-30', entries, outlets, products, targets, pointValue: 150 });

  assert.deepEqual(
    report.outlets.map((row) => row.name),
    ['Outlet A', 'Outlet B'],
    'a deactivated outlet with no points is left out'
  );

  const [a, b] = report.outlets;
  assert.equal(a.submitted, true);
  assert.equal(a.totalPoints, 130);
  assert.equal(a.achievement, 130);
  assert.equal(a.variance, 30);
  assert.equal(a.value, 19500);
  assert.deepEqual(a.byProduct, { gold: { quantity: 2, points: 100 }, bhadram: { quantity: 10, points: 30 } });

  assert.equal(b.submitted, false);
  assert.equal(b.totalPoints, 0);
  assert.equal(b.achievement, 0);
  assert.equal(b.variance, -50);

  assert.deepEqual(report.totals, {
    outletCount: 2,
    submittedCount: 1,
    pendingCount: 1,
    totalPacks: 12,
    totalPoints: 130,
    dailyTarget: 150,
    achievement: 86.67,
    variance: -20,
    value: 19500,
  });

  assert.deepEqual(
    report.products.map((p) => [p.name, p.quantity, p.points]),
    [
      ['Gold Interior', 2, 100],
      ['Bhadram Interior', 10, 30],
    ],
    'inactive products with no sales are not listed'
  );
});

test('daily report still shows a deactivated outlet and product that have points', () => {
  const entries = [entry('c', '2026-12-30', [item('old', 1, 5, 2)])];
  const report = buildDailyReport({ date: '2026-12-30', entries, outlets, products, targets, pointValue: 150 });

  assert.ok(report.outlets.some((row) => row.name === 'Closed Outlet' && row.totalPoints === 10));
  assert.ok(report.products.some((p) => p.name === 'Discontinued' && p.points === 10));
  // No target set, so there is no percentage to show.
  assert.equal(report.outlets.find((row) => row.name === 'Closed Outlet').achievement, null);
});

test('rupee value uses the point value saved with each entry', () => {
  const entries = [
    entry('a', '2026-12-01', [item('gold', 1, 10, 2.5)], 150), // 25 points -> 3750
    entry('a', '2026-12-02', [item('gold', 1, 10, 2.5)], 200), // 25 points -> 5000
  ];
  const report = buildMonthlyReport({
    month: '2026-12',
    entries,
    outlets,
    products,
    targets,
    pointValue: 200,
    today: '2026-12-30',
  });
  assert.equal(report.outlets[0].value, 8750);
});

test('monthly report totals, day-wise rows and catch-up pace', () => {
  const entries = [
    entry('a', '2026-12-01', [item('gold', 20, 4, 50)]), // 200
    entry('a', '2026-12-02', [item('gold', 20, 6, 50)]), // 300
    entry('b', '2026-12-01', [item('bhadram', 1, 20, 3)]), // 60
  ];
  const report = buildMonthlyReport({
    month: '2026-12',
    entries,
    outlets,
    products,
    targets,
    pointValue: 150,
    today: '2026-12-21',
  });

  assert.equal(report.daysInMonth, 31);
  assert.equal(report.elapsedDays, 21);
  assert.equal(report.remainingDays, 10);

  const a = report.outlets.find((row) => row.name === 'Outlet A');
  assert.equal(a.totalPoints, 500);
  assert.equal(a.daysSubmitted, 2);
  assert.equal(a.averagePerDay, 250);
  assert.deepEqual(a.bestDay, { date: '2026-12-02', points: 300 });
  assert.equal(a.achievement, 25);
  assert.equal(a.balance, 1500);
  assert.equal(a.requiredPerDay, 150);

  assert.equal(report.days.length, 31);
  const first = report.days[0];
  assert.equal(first.totalPoints, 260);
  assert.equal(first.dailyTarget, 150);
  assert.equal(first.submittedCount, 2);
  assert.deepEqual(first.byOutlet, { a: 200, b: 60 });
  assert.equal(report.days[2].submittedCount, 0);
  assert.equal(report.days[21].isFuture, true);
  assert.equal(report.days[20].isFuture, false);

  assert.equal(report.totals.totalPoints, 560);
  assert.equal(report.totals.monthlyTarget, 3000);
  assert.equal(report.totals.achievement, 18.67);
  assert.equal(report.totals.balance, 2440);
  assert.equal(report.totals.requiredPerDay, 244);
  assert.equal(report.totals.daysWithEntries, 2);
  assert.equal(report.totals.value, 84000);
});

test('a finished month has no catch-up pace and a future month has no elapsed days', () => {
  const past = buildMonthlyReport({ month: '2026-11', entries: [], outlets, products, targets, pointValue: 150, today: '2026-12-21' });
  assert.equal(past.elapsedDays, 30);
  assert.equal(past.remainingDays, 0);
  assert.equal(past.totals.requiredPerDay, null);

  const future = buildMonthlyReport({ month: '2027-01', entries: [], outlets, products, targets, pointValue: 150, today: '2026-12-21' });
  assert.equal(future.elapsedDays, 0);
  assert.ok(future.days.every((day) => day.isFuture));
});
