const logger = require('../utils/logger')
const { AppError } = require('../utils/AppError')

// ─── Handle specific error types ─────────────────────────────────────────────
const handleMongooseCastError = (err) =>
  new AppError(`Invalid value for field: ${err.path}`, 400)

const handleMongooseDuplicateKey = (err) => {
  const field = Object.keys(err.keyValue || {})[0] || 'field'
  const value = err.keyValue?.[field]
  return new AppError(`"${value}" is already in use for ${field}`, 400)
}

const handleMongooseValidation = (err) => {
  const messages = Object.values(err.errors || {}).map((e) => e.message)
  return new AppError(messages.join('. '), 400)
}

const handleJWTError = () =>
  new AppError('Invalid token. Please log in again.', 401)

const handleJWTExpired = () =>
  new AppError('Session expired. Please log in again.', 401)

// ─── Send error response ──────────────────────────────────────────────────────
const sendError = (err, res) => {
  const isProd = process.env.NODE_ENV === 'production'

  if (err.isOperational || !isProd) {
    // Known/operational errors — safe to expose
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    })
  }

  // Unknown/programming error in production — hide details
  logger.error('UNEXPECTED ERROR:', err)
  return res.status(500).json({
    success: false,
    message: 'Something went wrong. Please try again.',
  })
}

// ─── Global error handler middleware ─────────────────────────────────────────
exports.errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500

  // Normalise known Mongoose / JWT errors into AppErrors
  if (err.name === 'CastError') err = handleMongooseCastError(err)
  else if (err.code === 11000) err = handleMongooseDuplicateKey(err)
  else if (err.name === 'ValidationError') err = handleMongooseValidation(err)
  else if (err.name === 'JsonWebTokenError') err = handleJWTError()
  else if (err.name === 'TokenExpiredError') err = handleJWTExpired()

  sendError(err, res)
}
