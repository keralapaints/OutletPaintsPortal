// Creates the administrator, settings and default products if they do not exist yet.
// The server does the same on start, so this is only needed to set things up by hand.
//   npm run seed

import { bootstrap } from '../bootstrap.js';
import { connectDb, disconnectDb } from '../config/db.js';

try {
  await connectDb();
  await bootstrap();
  console.log('Seed complete.');
} catch (err) {
  console.error('Seed failed:', err.message);
  process.exitCode = 1;
} finally {
  await disconnectDb();
}
