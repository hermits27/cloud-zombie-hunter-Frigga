import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

const clientOrigin = 'http://localhost:5173';

// These requests are answered before the database is used.
describe('protection from bad requests', () => {
  it('answers 400 when the address is badly formed', async () => {
    const response = await request(createApp({ clientOrigin })).get('/api/resources/%E0%A4%A');
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('answers 429 after too many requests in one minute', async () => {
    const app = createApp({ clientOrigin, requestsPerMinute: 2 });
    await request(app).get('/api/unknown').expect(404);
    await request(app).get('/api/unknown').expect(404);

    const response = await request(app).get('/api/unknown');
    expect(response.status).toBe(429);
    expect(response.body.error).toEqual({
      code: 'TOO_MANY_REQUESTS',
      message: 'Too many requests. Wait a minute, then try again.',
      details: [],
    });
  });

  it('counts each visitor separately behind Cloudflare', async () => {
    const app = createApp({ clientOrigin, requestsPerMinute: 1 });
    const visit = (address) =>
      request(app).get('/api/unknown').set('CF-Connecting-IP', address);

    await visit('203.0.113.1').expect(404);
    await visit('203.0.113.1').expect(429);
    await visit('203.0.113.2').expect(404);
  });
});
