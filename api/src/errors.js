export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const badRequest = (message, details) => new HttpError(400, message, details);
export const notFound = (message = 'Not found') => new HttpError(404, message);

// Map Postgres/PostgREST error codes to HTTP errors so constraint violations become 4xx, not 500.
export function fromDb(error) {
  switch (error.code) {
    case '23505':
      return new HttpError(409, 'Duplicate record', error.details || error.message);
    case '23503':
      return new HttpError(400, 'Referenced record does not exist', error.details || error.message);
    case '23514':
    case '23502':
    case '22P02':
    case '22007':
    case '22008':
      return new HttpError(400, 'Invalid value', error.details || error.message);
    default:
      return new HttpError(500, 'Database error', error.message);
  }
}

// Throws on a Supabase error, returns data otherwise.
export function unwrap({ data, error }) {
  if (error) throw fromDb(error);
  return data;
}

export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export function errorMiddleware(err, req, res, _next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON' });
  }
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  const body = { error: err.message || 'Internal server error' };
  if (err.details) body.details = err.details;
  res.status(status).json(body);
}
