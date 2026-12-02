import { AppError } from '../errors/index.js';

export function notFoundHandler(req, res) {
  res.status(404).json({ status: 404, message: `Route ${req.method} ${req.originalUrl} not found` });
}

export function errorHandler(err, req, res, next) {
  let status = 500;
  let message = 'Internal Server Error';
  let errors;

  if (err instanceof AppError) {
    status = err.status;
    message = err.message;
    errors = err.errors;
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Invalid JSON body';
  } else if (err.code === '23505') {            // unique_violation
    status = 409;
    message = 'Resource with this unique value already exists';
  } else if (err.code === '23503') {            // foreign_key_violation
    status = 400;
    message = 'Related resource does not exist';
  } else if (['23502', '23514', '22P02'].includes(err.code)) {  // not null / check / bad format
    status = 400;
    message = 'Invalid data';
  }

  if (status === 500) console.error(err);

  const body = { status, message };
  if (errors && errors.length) body.errors = errors;
  res.status(status).json(body);
}
