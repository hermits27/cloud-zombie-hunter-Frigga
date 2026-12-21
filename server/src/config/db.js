import mongoose from 'mongoose';
import { Resource } from '../models/Resource.js';

export async function connectDatabase(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 });
  // Wait for the unique index, so duplicates are blocked from the first request.
  await Resource.init();
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === mongoose.ConnectionStates.connected;
}
