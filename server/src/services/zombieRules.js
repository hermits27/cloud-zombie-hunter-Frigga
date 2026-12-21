import { daysBetween } from '../utils/dates.js';

export const UNUSED_DAYS = 14;
export const LOW_CPU_PERCENT = 5;
export const KEEP_DAYS = 30;

const TYPES_WITH_CPU = ['server', 'database'];
const ATTACHABLE_TYPES = ['disk', 'ip_address'];

function checkUnused(resource, now) {
  // An unknown date is not proof that something is unused.
  if (!resource.lastUsedAt) return null;

  const days = daysBetween(resource.lastUsedAt, now);
  return days >= UNUSED_DAYS ? { rule: 'UNUSED', message: `Not used for ${days} days` } : null;
}

function checkLowCpu(resource) {
  const hasCpu = TYPES_WITH_CPU.includes(resource.type) && resource.avgCpuPercent != null;
  if (!hasCpu || resource.avgCpuPercent >= LOW_CPU_PERCENT) return null;

  return { rule: 'LOW_CPU', message: `Average CPU is only ${resource.avgCpuPercent}%` };
}

function checkUnattached(resource) {
  const isLoose = ATTACHABLE_TYPES.includes(resource.type) && resource.attached === false;
  return isLoose ? { rule: 'UNATTACHED', message: 'Not attached to any server' } : null;
}

// A kept resource is skipped for 30 days, then it is checked again.
function isKeepActive(resource, now) {
  return resource.status === 'kept' && daysBetween(resource.keptAt, now) < KEEP_DAYS;
}

/**
 * Decides if a resource is a zombie. This function does not read the database
 * or the clock. The same input always gives the same answer.
 */
export function assessResource(resource, now) {
  if (resource.status === 'buried' || isKeepActive(resource, now)) {
    return { isZombie: false, reasons: [], warnings: [] };
  }

  const reasons = [
    checkUnused(resource, now),
    checkLowCpu(resource),
    checkUnattached(resource),
  ].filter(Boolean);

  const warnings = [];
  if (!resource.owner) warnings.push('No owner');
  if (resource.status === 'kept') warnings.push(`Kept more than ${KEEP_DAYS} days ago, check it again`);

  return { isZombie: reasons.length > 0, reasons, warnings };
}
