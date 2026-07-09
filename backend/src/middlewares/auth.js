const jwt = require('jsonwebtoken')
const { AppError } = require('../utils/AppError')
const User = require('../models/auth/User')
const catchAsync = require('../utils/catchAsync')

// ─── authenticate — require valid JWT ────────────────────────────────────────
exports.authenticate = catchAsync(async (req, res, next) => {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Authentication required', 401)
  }

  const token = authHeader.split(' ')[1]
  const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET)

  const user = await User.findById(decoded.id).select('role isBlocked name phone email isVIP permissions')
  if (!user) throw new AppError('User no longer exists', 401)
  if (user.isBlocked) throw new AppError('Account is blocked. Contact support.', 403)

  req.user = user
  next()
})

// ─── optionalAuth — attach user if token present, never throw ────────────────
exports.optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1]
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET)
      const user = await User.findById(decoded.id).select('role isBlocked name')
      if (user && !user.isBlocked) req.user = user
    }
  } catch {
    // Silently ignore — optionalAuth never blocks the request
  }
  next()
}

// ─── authorize — role-based access control ────────────────────────────────────
exports.authorize = (...roles) => (req, res, next) => {
  // admin/owner usually bypass everything
  const adminRoles = ['admin', 'owner']
  
  if (!req.user) {
    return next(new AppError('You do not have permission to perform this action', 403))
  }

  // If user is admin/owner, they always have access
  if (adminRoles.includes(req.user.role)) {
    return next()
  }

  if (!roles.includes(req.user.role)) {
    return next(new AppError('You do not have permission to perform this action', 403))
  }
  next()
}

// ─── checkPermission — permission-based access control ────────────────────────
exports.checkPermission = (permission) => (req, res, next) => {
  // admin/owner bypass everything
  if (['admin', 'owner'].includes(req.user.role)) {
    return next()
  }

  if (!req.user.permissions || !req.user.permissions.includes(permission)) {
    return next(new AppError('You do not have permission to perform this action', 403))
  }

  next()
}
