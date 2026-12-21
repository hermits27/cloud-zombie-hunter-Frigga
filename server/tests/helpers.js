import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach } from 'vitest';
import { createApp } from '../src/app.js';
import { connectDatabase } from '../src/config/db.js';
import { Resource } from '../src/models/Resource.js';

export const app = createApp({ clientOrigin: 'http://localhost:5173' });

export const validResource = {
  name: 'test-server',
  provider: 'aws',
  type: 'server',
  owner: 'Asha',
  monthlyCostInr: 3000,
  avgCpuPercent: 2,
};

// Starts a real, temporary MongoDB for one test file and empties it before
// every test. Your own database is never touched.
export function useTestDatabase() {
  let mongo;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    await connectDatabase(mongo.getUri());
  });

  beforeEach(() => Resource.deleteMany({}));

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo?.stop();
  });
}
