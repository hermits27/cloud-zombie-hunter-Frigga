// An error we expect and want to explain to the user.
// Anything that is not an AppError is treated as a bug and hidden behind a 500.
export class AppError extends Error {
  constructor(status, code, message, details = []) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const badRequest = (message, details) =>
  new AppError(400, 'VALIDATION_ERROR', message, details);

export const notFound = (message) => new AppError(404, 'NOT_FOUND', message);

export const conflict = (message) => new AppError(409, 'CONFLICT', message);

export const tooLarge = (message) => new AppError(413, 'TOO_LARGE', message);

export const tooManyRequests = (message) => new AppError(429, 'TOO_MANY_REQUESTS', message);
