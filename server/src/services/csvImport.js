import { parse as parseCsv } from 'csv-parse/sync';
import { Resource } from '../models/Resource.js';
import { badRequest } from '../utils/AppError.js';
import { resourceSchema, toDetails } from '../validation/resourceSchemas.js';

export const MAX_ROWS = 500;

export const COLUMNS = [
  'name',
  'provider',
  'type',
  'owner',
  'monthly_cost_inr',
  'avg_cpu_percent',
  'last_used_date',
  'attached',
];

const YES = ['true', 'yes', '1'];
const NO = ['false', 'no', '0'];

// CSV values are always text. An empty number means "not given". Text that is
// not a number becomes NaN, which the validation then rejects.
const toNumber = (text, whenEmpty) => (text === '' ? whenEmpty : Number(text));

function toBoolean(text) {
  const value = text.toLowerCase();
  if (value === '' || YES.includes(value)) return true;
  if (NO.includes(value)) return false;
  return value; // Not a boolean, so the validation rejects it.
}

function readTable(buffer) {
  let table;
  try {
    table = parseCsv(buffer, {
      bom: true,
      info: true,
      trim: true,
      skip_empty_lines: true,
      relax_column_count: true,
    });
  } catch {
    throw badRequest('This file could not be read as CSV. Check for a missing quote mark.');
  }

  if (table.length === 0) throw badRequest('The CSV file is empty');

  const [header, ...rows] = table;
  const names = header.record.map((name) => name.toLowerCase());
  const missing = COLUMNS.filter((column) => !names.includes(column));

  if (missing.length > 0) throw badRequest(`Missing columns: ${missing.join(', ')}`);
  if (rows.length === 0) throw badRequest('The CSV file has a header but no rows');
  if (rows.length > MAX_ROWS) throw badRequest(`A CSV file can have at most ${MAX_ROWS} rows`);

  return { names, rows };
}

function toResourceInput(names, record) {
  const row = Object.fromEntries(names.map((name, index) => [name, record[index]]));
  return {
    name: row.name,
    provider: row.provider.toLowerCase(),
    type: row.type.toLowerCase(),
    owner: row.owner,
    monthlyCostInr: toNumber(row.monthly_cost_inr, undefined),
    avgCpuPercent: toNumber(row.avg_cpu_percent, null),
    lastUsedAt: row.last_used_date || null,
    attached: toBoolean(row.attached),
  };
}

const keyOf = ({ name, provider }) => `${provider}/${name}`;

export async function importResources(buffer) {
  const { names, rows } = readTable(buffer);
  const good = [];
  const errors = [];

  for (const { record, info } of rows) {
    if (record.length !== names.length) {
      errors.push({
        row: info.lines,
        messages: [`Expected ${names.length} values but found ${record.length}`],
      });
      continue;
    }

    const result = resourceSchema.safeParse(toResourceInput(names, record));
    if (result.success) {
      good.push({ row: info.lines, data: result.data });
    } else {
      errors.push({ row: info.lines, messages: toDetails(result.error).map((d) => d.message) });
    }
  }

  // Find names that already exist, in the database or earlier in this file.
  const existing = await Resource.find({ name: { $in: good.map(({ data }) => data.name) } }).lean();
  const seen = new Set(existing.map(keyOf));
  const toInsert = [];

  for (const { row, data } of good) {
    if (seen.has(keyOf(data))) {
      errors.push({ row, messages: [`"${data.name}" already exists for ${data.provider}`] });
    } else {
      seen.add(keyOf(data));
      toInsert.push(data);
    }
  }

  await Resource.insertMany(toInsert);
  return { imported: toInsert.length, errors: errors.sort((a, b) => a.row - b.row) };
}
