import { createApp } from './app.js';
import { connectDB } from './db.js';
import { env } from './env.js';
import { Lead } from './models/Lead.js';
import { seed } from './seed.js';

async function main() {
  await connectDB();

  // Auto-seed when the database is empty so the app is never blank on first run.
  const count = await Lead.estimatedDocumentCount();
  if (count === 0) {
    const inserted = await seed();
    // eslint-disable-next-line no-console
    console.log(`[startup] Empty database — seeded ${inserted} sample leads.`);
  }

  const app = createApp();
  app.listen(env.PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`[server] API listening on http://localhost:${env.PORT}`);
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('[server] Fatal startup error:', err);
  process.exit(1);
});
