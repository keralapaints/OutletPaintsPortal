import { createApp } from './app.js';
import { bootstrap } from './bootstrap.js';
import { connectDb } from './config/db.js';
import { env } from './config/env.js';

async function start() {
  await connectDb();
  await bootstrap();

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`Points portal API listening on port ${env.port} (${env.nodeEnv})`);
  });

  server.on('error', (err) => {
    const reason =
      err.code === 'EADDRINUSE'
        ? `Port ${env.port} is already in use. Stop the other program or change PORT in server/.env.`
        : err.message;
    console.error('Could not start the server:', reason);
    process.exit(1);
  });
}

start().catch((err) => {
  console.error('Could not start the server:', err.message);
  process.exit(1);
});
