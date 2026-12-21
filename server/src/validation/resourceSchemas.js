import { z } from 'zod';
import { PROVIDERS, STATUSES, TYPES } from '../models/Resource.js';
import { DAY_IN_MS } from '../utils/dates.js';

const oneOf = (values, label) =>
  z.enum(values, { error: `${label} must be one of: ${values.join(', ')}` });

function isRealDate(text) {
  const date = new Date(`${text}T00:00:00.000Z`);
  // JavaScript can turn 31 February into 3 March, so compare it with the input.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
}

const lastUsedDate = z
  .string({ error: 'Last used date must be written as YYYY-MM-DD' })
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Last used date must be written as YYYY-MM-DD')
  .refine(isRealDate, 'Last used date is not a real date')
  // India is ahead of UTC, so "today" there can still be "tomorrow" on the
  // server. One day of tolerance avoids rejecting a correct date.
  .refine((text) => new Date(text).getTime() <= Date.now() + DAY_IN_MS, 'Last used date cannot be in the future')
  .transform((text) => new Date(text));

export const resourceSchema = z
  .object({
    name: z
      .string({ error: 'Name is required' })
      .trim()
      .min(1, 'Name is required')
      .max(100, 'Name can have at most 100 characters'),
    provider: oneOf(PROVIDERS, 'Provider'),
    type: oneOf(TYPES, 'Type'),
    owner: z.string().trim().max(100, 'Owner can have at most 100 characters').default(''),
    monthlyCostInr: z
      .number({ error: 'Monthly cost must be a number' })
      .min(0, 'Monthly cost cannot be negative')
      .max(1_000_000_000, 'Monthly cost is too large'),
    avgCpuPercent: z
      .number({ error: 'CPU must be a number' })
      .min(0, 'CPU must be between 0 and 100')
      .max(100, 'CPU must be between 0 and 100')
      .nullable()
      .default(null),
    lastUsedAt: lastUsedDate.nullable().default(null),
    attached: z.boolean({ error: 'Attached must be true or false' }).default(true),
  })
  .refine(
    (resource) => resource.avgCpuPercent === null || ['server', 'database'].includes(resource.type),
    { path: ['avgCpuPercent'], error: 'CPU is only for servers and databases' },
  );

export const keepSchema = z.object({
  reason: z
    .string({ error: 'Reason is required' })
    .trim()
    .min(5, 'Reason must have at least 5 characters')
    .max(200, 'Reason can have at most 200 characters'),
});

export const listQuerySchema = z.object({
  status: oneOf(STATUSES, 'Status').optional(),
  type: oneOf(TYPES, 'Type').optional(),
  zombie: oneOf(['true', 'false'], 'Zombie').optional(),
  search: z.string({ error: 'Search must be text' }).trim().max(100).optional(),
});

// Turns Zod's errors into the simple list our API returns.
export function toDetails(zodError) {
  return zodError.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }));
}
