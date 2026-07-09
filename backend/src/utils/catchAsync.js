/**
 * Wraps async route handlers — eliminates try/catch boilerplate.
 * Any thrown error is forwarded to Express global error handler.
 */
const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next)
}

module.exports = catchAsync
