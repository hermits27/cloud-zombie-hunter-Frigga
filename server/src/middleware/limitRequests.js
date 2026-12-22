import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { tooManyRequests } from '../utils/AppError.js';

const ONE_MINUTE = 60 * 1000;

// Render runs behind Cloudflare, which puts the visitor's real address in this
// header. Without it, we would count Cloudflare's servers instead of visitors.
const visitorAddress = (req) => ipKeyGenerator(req.get('cf-connecting-ip') ?? req.ip);

// Stops one visitor from flooding the API. The counts are kept in memory, so
// they start again when the server restarts.
export function limitRequests(requestsPerMinute) {
  return rateLimit({
    windowMs: ONE_MINUTE,
    limit: requestsPerMinute,
    keyGenerator: visitorAddress,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res, next) =>
      next(tooManyRequests('Too many requests. Wait a minute, then try again.')),
  });
}
