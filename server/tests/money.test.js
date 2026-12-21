import { describe, expect, it } from 'vitest';
import {
  costPerSecond,
  savedSinceBurial,
  totalMonthlyCost,
  totalSaved,
} from '../src/services/money.js';

const NOW = new Date('2026-12-31T00:00:00Z');

describe('money', () => {
  it('adds monthly costs without decimal errors', () => {
    expect(totalMonthlyCost([{ monthlyCostInr: 0.1 }, { monthlyCostInr: 0.2 }])).toBe(0.3);
    expect(totalMonthlyCost([])).toBe(0);
  });

  it('turns a monthly cost into a cost per second', () => {
    // 30 days have 2,592,000 seconds.
    expect(costPerSecond(2_592_000)).toBe(1);
  });

  it('calculates savings since burial', () => {
    const buried = { costAtBurialInr: 3000, buriedAt: new Date('2026-12-21T00:00:00Z') };
    expect(savedSinceBurial(buried, NOW)).toBe(1000); // 100 a day for 10 days
    expect(totalSaved([buried, buried], NOW)).toBe(2000);
  });
});
