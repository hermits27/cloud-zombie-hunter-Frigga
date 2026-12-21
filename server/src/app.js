import cors from 'cors';
import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { limitRequests } from './middleware/limitRequests.js';
import { reportRoutes } from './routes/reportRoutes.js';
import { resourceRoutes } from './routes/resourceRoutes.js';

// The app is created separately from the server start, so tests can use it
// without opening a real port.
export function createApp({ clientOrigin, requestsPerMinute = 100 }) {
  const app = express();

  app.disable('x-powered-by');
  // Render puts one proxy in front of the app. This gives us the visitor's own
  // address, so visitors do not share one request limit.
  app.set('trust proxy', 1);
  app.use(cors({ origin: clientOrigin }));
  app.use('/api', limitRequests(requestsPerMinute));
  app.use(express.json({ limit: '100kb' }));

  app.use('/api', reportRoutes);
  app.use('/api/resources', resourceRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
