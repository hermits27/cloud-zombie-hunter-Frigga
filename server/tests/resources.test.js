import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { Resource } from '../src/models/Resource.js';
import { app, useTestDatabase, validResource } from './helpers.js';

useTestDatabase();

const add = async (changes = {}) => {
  const response = await request(app)
    .post('/api/resources')
    .send({ ...validResource, ...changes });
  expect(response.status).toBe(201);
  return response.body;
};

describe('creating and reading', () => {
  it('saves a resource and returns the zombie result', async () => {
    const created = await add();
    expect(created).toMatchObject({ name: 'test-server', status: 'active', isZombie: true });
    expect(await Resource.countDocuments()).toBe(1);

    const read = await request(app).get(`/api/resources/${created.id}`);
    expect(read.body.reasons[0].message).toBe('Average CPU is only 2%');
  });

  it('lists every wrong field and saves nothing', async () => {
    const response = await request(app)
      .post('/api/resources')
      .send({ provider: 'ibm', type: 'server', monthlyCostInr: -5 });

    expect(response.status).toBe(400);
    expect(response.body.error.details.map((detail) => detail.field)).toEqual([
      'name',
      'provider',
      'monthlyCostInr',
    ]);
    expect(await Resource.countDocuments()).toBe(0);
  });

  it.each([
    ['a date that does not exist', { lastUsedAt: '2026-02-31' }],
    ['a future date', { lastUsedAt: '2999-01-01' }],
    ['a wrong date format', { lastUsedAt: '22/12/2026' }],
    ['CPU on a disk', { type: 'disk', avgCpuPercent: 10 }],
  ])('rejects %s', async (_label, changes) => {
    const response = await request(app)
      .post('/api/resources')
      .send({ ...validResource, ...changes });
    expect(response.status).toBe(400);
  });

  it('rejects the same name for one provider, but allows it for another', async () => {
    await add();
    const duplicate = await request(app).post('/api/resources').send(validResource);
    expect(duplicate.status).toBe(409);
    await add({ provider: 'gcp' });
  });

  it('ignores a status sent by the user', async () => {
    expect((await add({ status: 'buried' })).status).toBe('active');
  });

  it('returns 404 for unknown and badly formed ids', async () => {
    for (const id of ['64b000000000000000000000', 'not-an-id']) {
      expect((await request(app).get(`/api/resources/${id}`)).status).toBe(404);
    }
  });

  it('returns 400 for broken JSON', async () => {
    const response = await request(app)
      .post('/api/resources')
      .set('Content-Type', 'application/json')
      .send('{"name":');
    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe('The request is not valid JSON');
  });
});

describe('filters', () => {
  it('filters by zombie, type and search', async () => {
    await add({ name: 'dead' });
    await add({ name: 'alive', avgCpuPercent: 60, owner: 'Neha' });
    await add({ name: 'disk.one', type: 'disk', avgCpuPercent: null });

    const names = async (query) =>
      (await request(app).get(`/api/resources?${query}`)).body.map((item) => item.name);

    expect(await names('zombie=true')).toEqual(['dead']);
    expect(await names('type=disk')).toEqual(['disk.one']);
    expect(await names('search=NEHA')).toEqual(['alive']);
    expect(await names('search=.')).toEqual(['disk.one']);
  });

  it('rejects an unknown filter value', async () => {
    expect((await request(app).get('/api/resources?status=asleep')).status).toBe(400);
  });
});

describe('editing and deleting', () => {
  it('updates and deletes a record', async () => {
    const { id } = await add();
    const updated = await request(app)
      .put(`/api/resources/${id}`)
      .send({ ...validResource, avgCpuPercent: 70 });
    expect(updated.body.isZombie).toBe(false);

    expect((await request(app).delete(`/api/resources/${id}`)).status).toBe(204);
    expect(await Resource.countDocuments()).toBe(0);
  });
});

describe('keep, bury and resurrect', () => {
  it('needs a reason to keep', async () => {
    const { id } = await add();
    const noReason = await request(app).post(`/api/resources/${id}/keep`).send({ reason: 'ok' });
    expect(noReason.status).toBe(400);

    const kept = await request(app)
      .post(`/api/resources/${id}/keep`)
      .send({ reason: 'Used every quarter' });
    expect(kept.body).toMatchObject({
      status: 'kept',
      keepReason: 'Used every quarter',
      isZombie: false,
    });
  });

  it('buries, remembers the cost, and can be undone', async () => {
    const { id } = await add();
    const buried = await request(app).post(`/api/resources/${id}/bury`);
    expect(buried.body).toMatchObject({ status: 'buried', costAtBurialInr: 3000 });

    const back = await request(app).post(`/api/resources/${id}/resurrect`);
    expect(back.body).toMatchObject({ status: 'active', costAtBurialInr: null, isZombie: true });
  });

  it('rejects actions that do not fit the current status', async () => {
    const { id } = await add();
    expect((await request(app).post(`/api/resources/${id}/resurrect`)).status).toBe(409);

    await request(app).post(`/api/resources/${id}/bury`);
    expect((await request(app).post(`/api/resources/${id}/bury`)).status).toBe(409);
    expect((await request(app).put(`/api/resources/${id}`).send(validResource)).status).toBe(409);
    const keep = await request(app).post(`/api/resources/${id}/keep`).send({ reason: 'Need it' });
    expect(keep.status).toBe(409);
  });
});
