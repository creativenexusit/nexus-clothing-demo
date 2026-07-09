const express = require('express')
const router = express.Router()
const { authenticate, authorize } = require('../../middlewares/auth')
const {
  sendOTP, verifyOTP, adminLogin,
  changePassword, refreshToken, logout, logoutAll, getMe, makeAdmin
} = require('../../controllers/auth.controller')

// ─── Customer flow (phone + OTP / auto-login) ─────────────────────────────────
// Step 1: Enter phone + name
//   → If SMS configured: OTP sent, autoLogin: false
//   → If SMS NOT configured: auto-logged in instantly, autoLogin: true
router.post('/send-otp', sendOTP)

// Step 2: Only called if autoLogin === false (SMS configured)
// Body: { phone, otp }
router.post('/verify-otp', verifyOTP)

// ─── Admin / Staff flow (phone + password) ─────────────────────────────────────
// Body: { phone, password }
router.post('/admin-login', adminLogin)

// ─── Token management ─────────────────────────────────────────────────────────
// Silent refresh — reads httpOnly cookie, rotates token
router.post('/refresh', refreshToken)

// ─── DEV ONLY: Make Admin ─────────────────────────────────────────────────────
router.get('/make-admin/:phone', makeAdmin)

// ─── Protected ───────────────────────────────────────────────────────────────
router.post('/logout', authenticate, logout)
router.post('/logout-all', authenticate, logoutAll)
router.get('/me', authenticate, getMe)

// Admin/Staff only — change password from dashboard
router.patch('/change-password', authenticate, authorize('admin', 'staff'), changePassword)

module.exports = router
