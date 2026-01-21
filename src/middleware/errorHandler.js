// Central error handler. Keeps responses consistent.
module.exports.errorHandler = (err, req, res, next) => {
  const status = err.statusCode || 500;
  const payload = {
    error: err.name || 'Error',
    message: err.message || 'Unexpected error',
  };

  // PG errors: https://www.postgresql.org/docs/current/errcodes-appendix.html
  if (err.code) payload.pg = { code: err.code, detail: err.detail };

  if (process.env.NODE_ENV !== 'production' && err.stack) {
    payload.stack = err.stack;
  }

  res.status(status).json(payload);
};
