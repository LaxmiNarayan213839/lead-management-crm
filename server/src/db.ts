import mongoose from 'mongoose';
import { env } from './env.js';

let memoryServer: { stop: () => Promise<unknown> } | null = null;

/**
 * Connect to MongoDB.
 *
 * - If `MONGODB_URI` is provided, connect to that real database.
 * - Otherwise spin up an in-memory MongoDB so the app runs anywhere with zero
 *   external setup (great for local dev, demos, and CI).
 */
export async function connectDB(): Promise<string> {
  let uri = env.MONGODB_URI;

  if (!uri) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const mem = await MongoMemoryServer.create();
    memoryServer = mem;
    uri = mem.getUri();
    // eslint-disable-next-line no-console
    console.log('[db] No MONGODB_URI set — using in-memory MongoDB.');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { dbName: 'lead_crm' });
  return uri;
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
