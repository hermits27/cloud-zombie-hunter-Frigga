import multer from 'multer';
import { AppError, badRequest, conflict, notFound, tooLarge } from '../utils/AppError.js';

const MONGO_DUPLICATE_KEY = 11000;

export function notFoundHandler(req, res, next) {
  next(notFound('This API address does not exist'));
}

// Turns known library errors into our own AppError.
function toAppError(error) {
  if (error instanceof AppError) return error;
  if (error.code === MONGO_DUPLICATE_KEY) {
    return conflict('A resource with this name already exists for this provider');
  }
  if (error instanceof multer.MulterError) {
    return error.code === 'LIMIT_FILE_SIZE'
      ? tooLarge('The CSV file must be 1 MB or smaller')
      : badRequest('Upload one CSV file in the "file" field');
  }
  if (error.type === 'entity.too.large') return tooLarge('The request is too large');
  if (error.type === 'entity.parse.failed') return badRequest('The request is not valid JSON');
  // Express marks other unreadable requests with 400, such as a broken address.
  if (error.status === 400) return badRequest('The request could not be read');
  return null;
}

// Express knows this is an error handler because it has four arguments.
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  const known = toAppError(error);
  if (!known) console.error(error);

  const { status, code, message, details } =
    known ?? new AppError(500, 'SERVER_ERROR', 'Something went wrong on the server. Try again.');

  return res.status(status).json({ error: { code, message, details } });
}
