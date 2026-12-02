import { ValidationError } from '../errors/index.js';

// source: 'body' | 'query' | 'params'
export const validate = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const errors = result.error.issues.map((i) => ({
      field: i.path.join('.') || source,
      message: i.message,
    }));
    return next(new ValidationError('Validation failed', errors));
  }
  req.validated = req.validated || {};
  req.validated[source] = result.data;
  next();
};
