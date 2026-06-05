import { connectDB, disconnectDB } from './db.js';
import { Lead } from './models/Lead.js';
import { generateSampleLeads } from './data/sampleLeads.js';

/**
 * Seed the database with realistic sample leads.
 * Safe to run repeatedly — it clears the leads collection first.
 */
export async function seed(): Promise<number> {
  const leads = generateSampleLeads();
  await Lead.deleteMany({});
  await Lead.insertMany(leads);
  return leads.length;
}

async function run() {
  await connectDB();
  const count = await seed();
  // eslint-disable-next-line no-console
  console.log(`[seed] Inserted ${count} sample leads.`);
  await disconnectDB();
  process.exit(0);
}

// Run only when invoked directly (npm run seed) — not when imported elsewhere.
const invokedDirectly =
  process.argv[1] && import.meta.url === `file://${process.argv[1]}`;
if (invokedDirectly) {
  run().catch((err) => {
    // eslint-disable-next-line no-console
    console.error('[seed] Failed:', err);
    process.exit(1);
  });
}
