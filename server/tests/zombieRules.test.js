import { describe, expect, it } from 'vitest';
import { assessResource } from '../src/services/zombieRules.js';
import { DAY_IN_MS } from '../src/utils/dates.js';

const NOW = new Date('2026-12-22T00:00:00Z');
const daysAgo = (days) => new Date(NOW.getTime() - days * DAY_IN_MS);

const healthy = {
  type: 'server',
  owner: 'Asha',
  avgCpuPercent: 50,
  lastUsedAt: NOW,
  attached: true,
  status: 'active',
};

const rulesFor = (changes) =>
  assessResource({ ...healthy, ...changes }, NOW).reasons.map((reason) => reason.rule);

describe('zombie rules', () => {
  it('does not flag a healthy resource', () => {
    expect(assessResource(healthy, NOW)).toEqual({ isZombie: false, reasons: [], warnings: [] });
  });

  it('flags a resource at exactly 14 unused days, but not at 13', () => {
    expect(rulesFor({ lastUsedAt: daysAgo(13) })).toEqual([]);
    expect(rulesFor({ lastUsedAt: daysAgo(14) })).toEqual(['UNUSED']);
  });

  it('flags CPU under 5%, but not exactly 5%', () => {
    expect(rulesFor({ avgCpuPercent: 5 })).toEqual([]);
    expect(rulesFor({ avgCpuPercent: 4.9 })).toEqual(['LOW_CPU']);
    expect(rulesFor({ avgCpuPercent: 0 })).toEqual(['LOW_CPU']);
  });

  it('flags loose disks and IP addresses, but not loose servers', () => {
    expect(rulesFor({ type: 'disk', attached: false })).toEqual(['UNATTACHED']);
    expect(rulesFor({ type: 'ip_address', attached: false })).toEqual(['UNATTACHED']);
    expect(rulesFor({ type: 'server', attached: false })).toEqual([]);
  });

  it('does not treat unknown values as proof', () => {
    expect(rulesFor({ lastUsedAt: null, avgCpuPercent: null })).toEqual([]);
  });

  it('gives every matching reason in plain words', () => {
    const { reasons } = assessResource(
      { ...healthy, avgCpuPercent: 2, lastUsedAt: daysAgo(45) },
      NOW,
    );
    expect(reasons.map((reason) => reason.message)).toEqual([
      'Not used for 45 days',
      'Average CPU is only 2%',
    ]);
  });

  it('warns about a missing owner without making it a zombie', () => {
    const result = assessResource({ ...healthy, owner: '' }, NOW);
    expect(result.isZombie).toBe(false);
    expect(result.warnings).toEqual(['No owner']);
  });

  it('skips a kept resource for 30 days, then checks it again', () => {
    const kept = { status: 'kept', avgCpuPercent: 1 };
    expect(rulesFor({ ...kept, keptAt: daysAgo(29) })).toEqual([]);
    expect(rulesFor({ ...kept, keptAt: daysAgo(30) })).toEqual(['LOW_CPU']);
  });

  it('never flags a buried resource', () => {
    expect(rulesFor({ status: 'buried', avgCpuPercent: 0 })).toEqual([]);
  });
});
