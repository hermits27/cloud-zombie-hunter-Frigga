import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { Resource } from '../src/models/Resource.js';
import { app, useTestDatabase } from './helpers.js';

useTestDatabase();

const HEADER =
  'name,provider,type,owner,monthly_cost_inr,avg_cpu_percent,last_used_date,attached';

const upload = (text) =>
  request(app).post('/api/resources/import').attach('file', Buffer.from(text), 'resources.csv');

describe('CSV import', () => {
  it('imports good rows', async () => {
    const response = await upload(
      `${HEADER}\nweb,AWS,server,Asha,5000,3,2026-10-01,\nip,gcp,ip_address,,300,,,no\n`,
    );
    expect(response.body).toEqual({ imported: 2, errors: [] });
    expect(await Resource.findOne({ name: 'ip' }).lean()).toMatchObject({
      attached: false,
      avgCpuPercent: null,
      lastUsedAt: null,
    });
  });

  it('saves good rows and explains bad ones with their row number', async () => {
    const response = await upload(
      [
        HEADER,
        'good,aws,server,Asha,5000,3,2026-10-01,yes',
        'bad-cost,aws,server,Asha,cheap,3,2026-10-01,yes',
        'good,aws,server,Asha,5000,3,2026-10-01,yes',
        'too,few,values',
        'no-cost,aws,disk,,,,,maybe',
      ].join('\n'),
    );

    expect(response.body).toEqual({
      imported: 1,
      errors: [
        { row: 3, messages: ['Monthly cost must be a number'] },
        { row: 4, messages: ['"good" already exists for aws'] },
        { row: 5, messages: ['Expected 8 values but found 3'] },
        { row: 6, messages: ['Monthly cost must be a number', 'Attached must be true or false'] },
      ],
    });
  });

  it('imports a file with exactly 500 rows, the limit', async () => {
    const rows = Array.from({ length: 500 }, (_, index) =>
      `resource-${index},aws,server,,1,,,`,
    ).join('\n');
    const response = await upload(`${HEADER}\n${rows}`);
    expect(response.status).toBe(200);
    expect(response.body.imported).toBe(500);
    expect(response.body.errors).toEqual([]);
  });

  it('accepts a UTF-8 BOM and case-insensitive column names', async () => {
    const header = HEADER.toUpperCase();
    const response = await upload(`\uFEFF${header}\nweb,aws,server,,10,,,`);
    expect(response.body).toEqual({ imported: 1, errors: [] });
    expect(await Resource.findOne({ name: 'web' }).lean()).not.toBeNull();
  });

  it('imports a repeated row once and reports the second one', async () => {
    const response = await upload(`${HEADER}\nweb,aws,server,,10,,,\nweb,aws,server,,10,,,`);
    expect(response.body).toEqual({
      imported: 1,
      errors: [{ row: 3, messages: ['"web" already exists for aws'] }],
    });
  });

  it.each([
    ['an empty file', '', 'The CSV file is empty'],
    ['a file with only a header', HEADER, 'The CSV file has a header but no rows'],
    ['missing columns', 'name,provider\na,aws', /^Missing columns: type, owner/],
    ['a broken quote', `${HEADER}\n"web,aws,server`, /could not be read as CSV/],
    ['too many rows', `${HEADER}\n${'x\n'.repeat(501)}`, /at most 500 rows/],
  ])('rejects %s', async (_label, text, message) => {
    const response = await upload(text);
    expect(response.status).toBe(400);
    expect(response.body.error.message).toMatch(message);
  });

  it('rejects a file over 1 MB and a missing file', async () => {
    expect((await upload('x'.repeat(1024 * 1024 + 1))).status).toBe(413);
    expect((await request(app).post('/api/resources/import')).status).toBe(400);
  });
});

describe('dashboard and graveyard', () => {
  it('starts empty', async () => {
    const { body } = await request(app).get('/api/dashboard');
    expect(body).toMatchObject({ resourceCount: 0, zombieCount: 0, monthlyWasteInr: 0 });
  });

  it('shows correct totals for the sample data', async () => {
    expect((await request(app).post('/api/sample-data')).body).toEqual({ added: 12 });

    const { body } = await request(app).get('/api/dashboard');
    expect(body).toMatchObject({
      resourceCount: 10,
      zombieCount: 6,
      buriedCount: 2,
      monthlyWasteInr: 34070, // 12400 + 9800 + 7600 + 2100 + 1850 + 320
      savedInr: 5220, // 5400/30 x 21 days + 900/30 x 48 days
    });
    expect(body.worstZombies).toHaveLength(5);
    expect(body.worstZombies[0].name).toBe('old-demo-server');

    const graveyard = await request(app).get('/api/graveyard');
    expect(graveyard.body).toMatchObject({ savedInr: 5220, savedPerMonthInr: 6300 });
    expect(graveyard.body.resources).toHaveLength(2);
  });

  it('adds sample data only when the database is empty', async () => {
    await request(app).post('/api/sample-data');
    expect((await request(app).post('/api/sample-data')).status).toBe(409);
  });

  it('reports health, and 404 for unknown addresses', async () => {
    expect((await request(app).get('/api/health')).body.database).toBe('connected');
    expect((await request(app).get('/api/nothing')).body.error.code).toBe('NOT_FOUND');
  });
});
