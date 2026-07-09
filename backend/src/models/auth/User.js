const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const addressSchema = new mongoose.Schema({
  label: { type: String, default: 'Home', trim: true },
  fullName: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  addressLine1: { type: String, required: true, trim: true },
  addressLine2: { type: String, default: '', trim: true },
  city: { type: String, required: true, trim: true },
  district: { type: String, required: true, trim: true },
  postalCode: { type: String, default: '', trim: true },
  isDefault: { type: Boolean, default: false },
}, { _id: true })

const userSchema = new mongoose.Schema({
  // ─── Core (required for all) ──────────────────────────────────────────────
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [60, 'Name is too long'],
  },
  phone: {
    type: String,
    required: [true, 'Phone is required'],
    unique: true,
    trim: true,
    match: [/^(\+8801|01)[3-9]\d{8}$/, 'Enter a valid BD phone number'],
  },

  // ─── Optional profile info (NOT used for auth) ────────────────────────────
  email: { type: String, default: null, lowercase: true, trim: true, sparse: true },
  avatar: { type: String, default: null },

  // ─── Password — ONLY for admin/staff, never for customers ─────────────────
  // customers use OTP flow, never set a password
  password: { type: String, select: false, default: null },
  passwordChangedAt: { type: Date, default: null, select: false },

  // ─── Role & status ────────────────────────────────────────────────────────
  role: { type: String, enum: ['customer', 'staff', 'manager', 'admin'], default: 'customer' },
  permissions: [{ type: String }],
  isBlocked: { type: Boolean, default: false },
  isVIP: { type: Boolean, default: false },
  isGuest: { type: Boolean, default: false },

  // ─── Fraud Tracking ───────────────────────────────────────────────────────
  isFraudulent: { type: Boolean, default: false },
  fraudScore: { type: Number, default: 0 },
  fraudNotes: { type: String, default: '' },

  // ─── Addresses ────────────────────────────────────────────────────────────
  addresses: [addressSchema],
  primaryDistrict: { type: String, default: null, trim: true }, // For easy demographics tracking

  // ─── OTP (hidden from API responses) ─────────────────────────────────────
  otpCode: { type: String, select: false },
  otpExpiry: { type: Date, select: false },
  otpAttempts: { type: Number, default: 0, select: false },
  otpLockedUntil: { type: Date, default: null, select: false },

  // ─── Multi-device sessions ────────────────────────────────────────────────
  refreshTokens: [{
    token: String,
    createdAt: { type: Date, default: Date.now },
    _id: false,
  }],

  // ─── E-commerce stats (updated async, not source of truth) ───────────────
  totalOrders: { type: Number, default: 0 },
  totalSpent: { type: Number, default: 0 },
  totalCancelledOrders: { type: Number, default: 0 },
  lastOrderAt: { type: Date, default: null }

}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })

// ─── Indexes ──────────────────────────────────────────────────────────────────
userSchema.index({ role: 1 })
userSchema.index({ isVIP: 1 })
userSchema.index({ createdAt: -1 })

// ─── Virtual: customer segment ────────────────────────────────────────────────
userSchema.virtual('segment').get(function () {
  if (this.isVIP) return 'VIP'
  if (this.totalOrders === 0) return 'New'
  if (this.totalOrders >= 10) return 'Regular'
  if (this.totalOrders >= 3) return 'Occasional'
  return 'New'
})

// ─── Hash password before save ────────────────────────────────────────────────
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next()
  this.password = await bcrypt.hash(this.password, 12)
  this.passwordChangedAt = new Date()
  next()
})

// ─── Compare plain password ───────────────────────────────────────────────────
userSchema.methods.checkPassword = async function (plain) {
  if (!this.password) return false
  return bcrypt.compare(plain, this.password)
}

// ─── Set & hash OTP ───────────────────────────────────────────────────────────
userSchema.methods.setOTP = async function (plainOTP) {
  this.otpCode = await bcrypt.hash(plainOTP, 10)
  this.otpExpiry = new Date(Date.now() + 5 * 60 * 1000)
  this.otpAttempts = 0
  this.otpLockedUntil = null
  await this.save({ validateBeforeSave: false })
}

// ─── Verify OTP (throws on lock/expiry, returns bool) ────────────────────────
userSchema.methods.verifyOTP = async function (plainOTP) {
  const user = await this.constructor
    .findById(this._id)
    .select('+otpCode +otpExpiry +otpAttempts +otpLockedUntil')

  if (user.otpLockedUntil && user.otpLockedUntil > Date.now()) {
    const mins = Math.ceil((user.otpLockedUntil - Date.now()) / 60000)
    throw new Error(`OTP locked. Try again in ${mins} minute(s).`)
  }
  if (!user.otpCode || !user.otpExpiry || user.otpExpiry < Date.now()) {
    throw new Error('OTP expired. Please request a new one.')
  }

  const valid = await bcrypt.compare(plainOTP, user.otpCode)
  if (!valid) {
    user.otpAttempts += 1
    if (user.otpAttempts >= 5) {
      user.otpLockedUntil = new Date(Date.now() + 15 * 60 * 1000)
    }
    await user.save({ validateBeforeSave: false })
    this.otpAttempts = user.otpAttempts
    return false
  }

  await this.constructor.findByIdAndUpdate(this._id, {
    $unset: { otpCode: '', otpExpiry: '' },
    $set: { otpAttempts: 0, otpLockedUntil: null },
  })
  return true
}

// ─── Set default address ──────────────────────────────────────────────────────
userSchema.methods.setDefaultAddress = function (addressId) {
  this.addresses.forEach((a) => {
    a.isDefault = a._id.toString() === addressId.toString()
  })
}

module.exports = mongoose.model('User', userSchema)
