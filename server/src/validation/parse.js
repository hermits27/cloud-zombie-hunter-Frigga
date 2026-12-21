import { badRequest } from '../utils/AppError.js';
import { toDetails } from './resourceSchemas.js';

// Returns clean data, or throws a 400 error that lists every wrong field.
export function parse(schema, input) {
  const result = schema.safeParse(input ?? {});
  if (!result.success) {
    throw badRequest('Please fix the fields below', toDetails(result.error));
  }
  return result.data;
}
