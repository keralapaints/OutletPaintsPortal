// Adds three sample outlets and about three weeks of made-up points so the reports
// have something to show. For trying the portal out only: do not run it on live data.
//   npm run seed:demo

import { bootstrap } from '../bootstrap.js';
import { connectDb, disconnectDb } from '../config/db.js';
import { env } from '../config/env.js';
import { User } from '../modules/auth/user.model.js';
import { saveEntry } from '../modules/entries/entry.service.js';
import { Outlet } from '../modules/outlets/outlet.model.js';
import { Product } from '../modules/products/product.model.js';
import { datesOfMonth, monthOf, todayKey } from '../utils/dates.js';

const DEMO_OUTLETS = [
  { name: 'Demo Outlet Kottayam', code: 'DEMO-KTM', location: 'Kottayam', dailyTarget: 400, monthlyTarget: 10000 },
  { name: 'Demo Outlet Kochi', code: 'DEMO-KOC', location: 'Kochi', dailyTarget: 550, monthlyTarget: 14000 },
  { name: 'Demo Outlet Thrissur', code: 'DEMO-TSR', location: 'Thrissur', dailyTarget: 300, monthlyTarget: 8000 },
];

// Small repeatable pseudo-random generator, so every run produces the same sample data.
function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

try {
  await connectDb();
  await bootstrap();

  const admin = await User.findOne({ role: 'admin' });
  if (!admin) throw new Error('No administrator exists. Set ADMIN_EMAIL and ADMIN_PASSWORD in .env first.');

  const outlets = [];
  for (const data of DEMO_OUTLETS) {
    // eslint-disable-next-line no-await-in-loop
    const outlet = (await Outlet.findOne({ name: data.name })) || (await Outlet.create(data));
    outlets.push(outlet);
  }

  const products = await Product.find({ isActive: true }).lean();
  const today = todayKey(env.timezone);
  const random = createRandom(20261230);
  const dates = datesOfMonth(monthOf(today)).filter((date) => date <= today);

  let saved = 0;
  for (const date of dates) {
    for (const [index, outlet] of outlets.entries()) {
      // Leave today's last outlet empty so the "pending" state is visible.
      if (date === today && index === outlets.length - 1) continue;

      const scale = 0.6 + index * 0.25;
      const lines = [];
      for (const product of products) {
        for (const pack of product.packs) {
          const isBulk = pack.size >= 15;
          const chance = isBulk ? 0.55 : 0.4;
          if (random() > chance) continue;
          const quantity = Math.max(1, Math.round(random() * (isBulk ? 4 : 12) * scale));
          lines.push({ productId: String(product._id), packId: String(pack._id), quantity });
        }
      }

      // eslint-disable-next-line no-await-in-loop
      await saveEntry({ outletId: String(outlet._id), date, lines, notes: '', refreshRates: false }, admin);
      saved += 1;
    }
  }

  console.log(`Demo data ready: ${outlets.length} outlets, ${saved} daily entries.`);
} catch (err) {
  console.error('Demo seed failed:', err.message);
  process.exitCode = 1;
} finally {
  await disconnectDb();
}
