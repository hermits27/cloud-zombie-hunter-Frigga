import { rateLimit } from 'express-rate-limit';
import { tooManyRequests } from '../utils/AppError.js';

const ONE_MINUTE = 60 * 1000;

// Stops one visitor from flooding the API. The counts are kept in memory, so
// they start again when the server restarts.
export function limitRequests(requestsPerMinute) {
  return rateLimit({
    windowMs: ONE_MINUTE,
    limit: requestsPerMinute,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res, next) =>
      next(tooManyRequests('Too many requests. Wait a minute, then try again.')),
  });
}
