/**
 * Validates part of the request with a zod schema.
 * The parsed result is placed on req.validated[source] so handlers never read raw input.
 */
export const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) return next(result.error);
  req.validated = { ...(req.validated || {}), [source]: result.data };
  next();
};
