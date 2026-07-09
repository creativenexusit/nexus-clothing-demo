const jwt = require('jsonwebtoken')
const { StatusCodes } = require('http-status-codes')
const catchAsync = require('../utils/catchAsync')
const { AppError } = require('../utils/AppError')
const User = require('../models/auth/User')
const { sendSMS } = require('../services/sms/smsService')
const logger = require('../utils/logger')

// ─── Helpers ──────────────────────────────────────────────────────────────────
const generateOTP = () => String(Math.floor(100000 + Math.random() * 900000))

const signTokens = (userId, role) => ({
  accessToken: jwt.sign(
    { id: userId, role },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m' }
  ),
  refreshToken: jwt.sign(
    { id: userId },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES || '7d' }
  ),
})

const cookieOpts = (maxAge) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax',
  maxAge,
})

const setAuthCookies = (res, accessToken, refreshToken) => {
  res.cookie('accessToken', accessToken, cookieOpts(15 * 60 * 1000))
  res.cookie('refreshToken', refreshToken, {
    ...cookieOpts(7 * 24 * 60 * 60 * 1000),
    path: '/api/auth/refresh',
  })
}

const clearAuthCookies = (res) => {
  res.clearCookie('accessToken')
  res.clearCookie('refreshToken', { path: '/api/auth/refresh' })
}

// ─── DEV ONLY: Make Admin Endpoint ────────────────────────────────────────────
exports.makeAdmin = catchAsync(async (req, res) => {
  const { phone } = req.params
  let user = await User.findOne({ phone })
  
  if (!user) {
    user = new User({ phone, name: 'Admin', role: 'admin' })
  } else {
    user.role = 'admin'
  }
  
  // Set default password '12345678'
  user.password = '12345678'
  await user.save()

  res.json({
    success: true,
    message: `User ${phone} is now an ADMIN. Password: 12345678. Login at /admin/login`,
    user: { phone: user.phone, role: user.role }
  })
})

const isSmsConfigured = () => !!(process.env.SMS_API_KEY && process.env.SMS_API_KEY.length > 5)

// ─── Safe user response (no sensitive fields) ─────────────────────────────────
const safeUser = (user) => ({
  _id: user._id,
  name: user.name,
  phone: user.phone,
  role: user.role,
  permissions: user.permissions || [],
  isVIP: user.isVIP,
  segment: user.segment,
  totalOrders: user.totalOrders,
})

// ─── Store refresh token in DB (max 5 devices) ───────────────────────────────
const storeRefreshToken = async (user, refreshToken) => {
  user.refreshTokens = [{ token: refreshToken }, ...user.refreshTokens.slice(0, 4)]
  await user.save({ validateBeforeSave: false })
}

// ═══════════════════════════════════════════════════════════════════════════════
//  CUSTOMER AUTH — Phone + OTP (no password)
// ═══════════════════════════════════════════════════════════════════════════════

// ─── POST /api/auth/send-otp ──────────────────────────────────────────────────
// • If SMS not configured → auto-login (no OTP verification step needed)
// • If SMS configured → send OTP to phone
exports.sendOTP = catchAsync(async (req, res) => {
  const { phone, name } = req.body
  if (!phone) throw new AppError('Phone number is required', StatusCodes.BAD_REQUEST)

  // Find or create user
  let user = await User.findOne({ phone })
  const isNewUser = !user

  if (isNewUser) {
    if (!name) throw new AppError('Your name is required to create an account', StatusCodes.BAD_REQUEST)
    user = await User.create({ phone, name, role: 'customer' })
    logger.info(`[Auth] New customer: ${phone}`)
  }

  if (user.isBlocked) {
    throw new AppError('Account suspended. Contact support.', StatusCodes.FORBIDDEN)
  }

  // ── If SMS gateway NOT configured → auto-login without OTP ──────────────
  if (!isSmsConfigured()) {
    const { accessToken, refreshToken } = signTokens(user._id, user.role)
    await storeRefreshToken(user, refreshToken)
    setAuthCookies(res, accessToken, refreshToken)

    return res.status(StatusCodes.OK).json({
      success: true,
      autoLogin: true, // tells frontend to skip OTP step
      message: isNewUser
        ? `Account created! Welcome, ${user.name}`
        : `Welcome back, ${user.name}`,
      data: { accessToken, user: safeUser(user) },
    })
  }

  // ── SMS configured → generate OTP and send ───────────────────────────────
  const otp = generateOTP()
  await user.setOTP(otp)

  try {
    await sendSMS(
      phone,
      `Smart Clothing OTP: ${otp} — ৫ মিনিট বৈধ। কাউকে জানাবেন না।`
    )
    logger.info(`[Auth] OTP sent to ${phone}`)
  } catch (err) {
    logger.error(`[Auth] SMS failed: ${err.message}`)
    throw new AppError('OTP পাঠানো যায়নি। একটু পরে আবার চেষ্টা করুন।', StatusCodes.SERVICE_UNAVAILABLE)
  }

  res.status(StatusCodes.OK).json({
    success: true,
    autoLogin: false,
    message: 'OTP sent to your phone',
    isNewUser,
    ...(process.env.NODE_ENV === 'development' && { devOTP: otp }),
  })
})

// ─── POST /api/auth/verify-otp ────────────────────────────────────────────────
exports.verifyOTP = catchAsync(async (req, res) => {
  const { phone, otp } = req.body
  if (!phone || !otp) throw new AppError('Phone and OTP are required', StatusCodes.BAD_REQUEST)

  const user = await User.findOne({ phone })
  if (!user) throw new AppError('No account found. Please enter your phone first.', StatusCodes.NOT_FOUND)
  if (user.isBlocked) throw new AppError('Account suspended.', StatusCodes.FORBIDDEN)

  let valid
  try {
    valid = await user.verifyOTP(otp)
  } catch (err) {
    throw new AppError(err.message, StatusCodes.UNAUTHORIZED)
  }

  if (!valid) {
    const remaining = Math.max(0, 5 - user.otpAttempts)
    throw new AppError(
      remaining > 0 ? `Invalid OTP — ${remaining} attempt(s) left` : 'Account locked 15 min',
      StatusCodes.UNAUTHORIZED
    )
  }

  if (user.isGuest) {
    user.isGuest = false
    await user.save({ validateBeforeSave: false })
  }

  const { accessToken, refreshToken } = signTokens(user._id, user.role)
  await storeRefreshToken(user, refreshToken)
  setAuthCookies(res, accessToken, refreshToken)

  res.status(StatusCodes.OK).json({
    success: true,
    message: 'Login successful',
    data: { accessToken, user: safeUser(user) },
  })
})

// ═══════════════════════════════════════════════════════════════════════════════
//  ADMIN / STAFF AUTH — Phone + Password
// ═══════════════════════════════════════════════════════════════════════════════

// ─── POST /api/auth/admin-login ───────────────────────────────────────────────
exports.adminLogin = catchAsync(async (req, res) => {
  const { phone, password } = req.body
  if (!phone || !password) {
    throw new AppError('Phone and password are required', StatusCodes.BAD_REQUEST)
  }

  // Must be owner, manager, or staff
  const user = await User.findOne({ phone, role: { $in: ['admin', 'manager', 'staff'] } })
    .select('+password')

  if (!user) {
    throw new AppError('Invalid credentials', StatusCodes.UNAUTHORIZED) // generic message
  }
  if (user.isBlocked) {
    throw new AppError('Account suspended. Contact your administrator.', StatusCodes.FORBIDDEN)
  }
  if (!user.password) {
    throw new AppError('No password set. Please contact the super admin.', StatusCodes.UNAUTHORIZED)
  }

  const isValid = await user.checkPassword(password)
  if (!isValid) {
    throw new AppError('Invalid credentials', StatusCodes.UNAUTHORIZED)
  }

  const { accessToken, refreshToken } = signTokens(user._id, user.role)
  await storeRefreshToken(user, refreshToken)
  setAuthCookies(res, accessToken, refreshToken)

  logger.info(`[Auth] Admin login: ${phone} (${user.role})`)

  res.status(StatusCodes.OK).json({
    success: true,
    message: 'Welcome to the dashboard',
    data: { accessToken, user: safeUser(user) },
  })
})

// ─── PATCH /api/auth/change-password ─────────────────────────────────────────
// Admin/Staff only — change own password from dashboard
exports.changePassword = catchAsync(async (req, res) => {
  const { currentPassword, newPassword } = req.body
  if (!currentPassword || !newPassword) {
    throw new AppError('Current and new password are required', StatusCodes.BAD_REQUEST)
  }
  if (newPassword.length < 8) {
    throw new AppError('Password must be at least 8 characters', StatusCodes.BAD_REQUEST)
  }

  const user = await User.findById(req.user._id).select('+password')
  if (!user) throw new AppError('User not found', StatusCodes.NOT_FOUND)
  if (!['admin', 'staff'].includes(user.role)) {
    throw new AppError('Only admin/staff can set passwords', StatusCodes.FORBIDDEN)
  }

  // Verify current password if already set
  if (user.password) {
    const valid = await user.checkPassword(currentPassword)
    if (!valid) throw new AppError('Current password is incorrect', StatusCodes.UNAUTHORIZED)
  }

  user.password = newPassword // pre-save hook hashes it
  await user.save()

  // Revoke all other sessions for security
  user.refreshTokens = []
  await user.save({ validateBeforeSave: false })
  clearAuthCookies(res)

  res.status(StatusCodes.OK).json({
    success: true,
    message: 'Password changed. Please log in again.',
  })
})

// ═══════════════════════════════════════════════════════════════════════════════
//  SHARED — Refresh, Logout, Me
// ═══════════════════════════════════════════════════════════════════════════════

// ─── POST /api/auth/refresh ───────────────────────────────────────────────────
exports.refreshToken = catchAsync(async (req, res) => {
  const token = req.cookies?.refreshToken
  if (!token) throw new AppError('No session. Please log in.', StatusCodes.UNAUTHORIZED)

  let decoded
  try {
    decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET)
  } catch {
    throw new AppError('Session expired. Please log in again.', StatusCodes.UNAUTHORIZED)
  }

  const user = await User.findById(decoded.id).select('role isBlocked refreshTokens')
  if (!user) throw new AppError('User not found.', StatusCodes.UNAUTHORIZED)
  if (user.isBlocked) throw new AppError('Account suspended.', StatusCodes.FORBIDDEN)

  const tokenExists = user.refreshTokens.some((t) => t.token === token)
  if (!tokenExists) throw new AppError('Session invalid. Please log in again.', StatusCodes.UNAUTHORIZED)

  // Rotate token
  const { accessToken, refreshToken: newRefresh } = signTokens(user._id, user.role)
  user.refreshTokens = [
    { token: newRefresh },
    ...user.refreshTokens.filter((t) => t.token !== token).slice(0, 3),
  ]
  await user.save({ validateBeforeSave: false })
  setAuthCookies(res, accessToken, newRefresh)

  res.status(StatusCodes.OK).json({ success: true, data: { accessToken } })
})

// ─── POST /api/auth/logout ────────────────────────────────────────────────────
exports.logout = catchAsync(async (req, res) => {
  const token = req.cookies?.refreshToken
  if (token && req.user) {
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { refreshTokens: { token } },
    }).catch(() => {})
  }
  clearAuthCookies(res)
  res.status(StatusCodes.OK).json({ success: true, message: 'Logged out successfully' })
})

// ─── POST /api/auth/logout-all ────────────────────────────────────────────────
exports.logoutAll = catchAsync(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { refreshTokens: [] })
  clearAuthCookies(res)
  res.status(StatusCodes.OK).json({ success: true, message: 'Logged out from all devices' })
})

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
exports.getMe = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id)
    .select('-refreshTokens -otpCode -otpExpiry -otpAttempts -otpLockedUntil -password')
    .lean()
  if (!user) throw new AppError('User not found', StatusCodes.NOT_FOUND)
  res.status(StatusCodes.OK).json({ success: true, data: { user } })
})
