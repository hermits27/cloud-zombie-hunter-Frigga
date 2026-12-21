import { DAY_IN_MS } from '../utils/dates.js';

// Real months have different lengths. We always use 30 days, so results are
// easy to check by hand.
export const DAYS_IN_MONTH = 30;
const SECONDS_IN_MONTH = DAYS_IN_MONTH * 24 * 60 * 60;

const roundToPaise = (amount) => Math.round(amount * 100) / 100;

export function totalMonthlyCost(resources) {
  return roundToPaise(resources.reduce((sum, resource) => sum + resource.monthlyCostInr, 0));
}

export function costPerSecond(monthlyCostInr) {
  return monthlyCostInr / SECONDS_IN_MONTH;
}

export function savedSinceBurial(resource, now) {
  const daysBuried = Math.max(0, now.getTime() - new Date(resource.buriedAt).getTime()) / DAY_IN_MS;
  return roundToPaise((resource.costAtBurialInr / DAYS_IN_MONTH) * daysBuried);
}

export function totalSaved(resources, now) {
  return roundToPaise(resources.reduce((sum, resource) => sum + savedSinceBurial(resource, now), 0));
}
