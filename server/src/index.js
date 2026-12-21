import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { loadEnv } from './config/env.js';

function stopWithError(error) {
  console.error('Could not start the server:', error.message);
  process.exit(1);
}

async function start() {
  const env = loadEnv();
  await connectDatabase(env.mongodbUri);

  // Express 5 also calls this function when the port cannot be opened.
  createApp({ clientOrigin: env.clientOrigin }).listen(env.port, (error) => {
    if (error) stopWithError(error);
    console.log(`API is running on port ${env.port}`);
  });
}

start().catch(stopWithError);
