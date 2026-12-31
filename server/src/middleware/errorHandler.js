import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

export function notFound(req, _res, next) {
  next(ApiError.notFound(`No route for ${req.method} ${req.originalUrl}`));
}

function toResponse(err) {
  if (err instanceof ApiError) {
    return { status: err.statusCode, body: { message: err.message, details: err.details } };
  }

  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }));
    const first = details[0];
    const message = first ? `${first.field ? `${first.field}: ` : ''}${first.message}` : 'Check the details and try again.';
    return { status: 400, body: { message, details } };
  }

  if (err?.name === 'ValidationError') {
    const details = Object.values(err.errors || {}).map((e) => ({ field: e.path, message: e.message }));
    return { status: 400, body: { message: details[0]?.message || 'Check the details and try again.', details } };
  }

  if (err?.name === 'CastError') {
    return { status: 400, body: { message: 'That id is not valid.' } };
  }

  if (err?.code === 11000) {
    const field =
      Object.keys(err.keyPattern || err.keyValue || {})[0] || /index: (?:\S+\.)?\$?([A-Za-z]+)_/.exec(err.message || '')?.[1];
    return { status: 409, body: { message: field ? `Another record already uses this ${field}.` : 'This record already exists.' } };
  }

  if (err?.type === 'entity.parse.failed') {
    return { status: 400, body: { message: 'The request body is not valid JSON.' } };
  }

  return { status: 500, body: { message: 'Something went wrong on the server. Try again.' } };
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  const { status, body } = toResponse(err);
  if (status >= 500) console.error(err);
  if (!env.isProduction && status >= 500) body.stack = err.stack;
  res.status(status).json(body);
}
