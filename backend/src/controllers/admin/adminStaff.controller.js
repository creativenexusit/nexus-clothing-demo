const { StatusCodes } = require('http-status-codes')
const catchAsync = require('../../utils/catchAsync')
const User = require('../../models/auth/User')
const { AppError } = require('../../utils/AppError')
const bcrypt = require('bcryptjs')

// ─── GET /api/admin/staff ───────────────────────────────────────────────────
exports.getAllStaff = catchAsync(async (req, res) => {
  const staff = await User.find({ role: { $ne: 'customer' } })
    .select('-refreshTokens -otpCode -otpExpiry')
    .sort({ createdAt: -1 })
    .lean()
    
  res.status(StatusCodes.OK).json({ success: true, data: { staff } })
})

// ─── POST /api/admin/staff ──────────────────────────────────────────────────
exports.createStaff = catchAsync(async (req, res) => {
  const { name, phone, email, password, role, permissions } = req.body

  if (!name || !phone || !password || !role) {
    throw new AppError('Name, phone, password, and role are required', StatusCodes.BAD_REQUEST)
  }

  if (password.length < 8) {
    throw new AppError('Password must be at least 8 characters long', StatusCodes.BAD_REQUEST)
  }

  const existingUser = await User.findOne({ phone })
  if (existingUser) {
    throw new AppError('A user with this phone number already exists', StatusCodes.CONFLICT)
  }

  // Create staff user. The pre-save hook in User model handles password hashing.
  const newStaff = await User.create({
    name,
    phone,
    email: email || undefined,
    password, 
    role,
    permissions: permissions || [],
  })

  // Exclude password from response
  newStaff.password = undefined

  res.status(StatusCodes.CREATED).json({ 
    success: true, 
    message: 'Staff member created successfully',
    data: { staff: newStaff } 
  })
})

// ─── PUT /api/admin/staff/:id ───────────────────────────────────────────────
exports.updateStaff = catchAsync(async (req, res) => {
  const { name, phone, email, role, permissions, password } = req.body
  const staffId = req.params.id

  const staff = await User.findById(staffId)
  if (!staff) {
    throw new AppError('Staff member not found', StatusCodes.NOT_FOUND)
  }

  if (staff.role === 'customer') {
    throw new AppError('Cannot edit customer from staff management', StatusCodes.BAD_REQUEST)
  }

  // Check phone duplication if changing phone
  if (phone && phone !== staff.phone) {
    const existing = await User.findOne({ phone })
    if (existing) {
      throw new AppError('Phone number already in use by another user', StatusCodes.CONFLICT)
    }
    staff.phone = phone
  }

  if (name) staff.name = name
  if (email !== undefined) staff.email = email
  if (role) staff.role = role
  if (permissions) staff.permissions = permissions
  if (password) {
    if (password.length < 8) throw new AppError('Password must be at least 8 characters', StatusCodes.BAD_REQUEST)
    staff.password = password // Will be hashed by pre-save hook
  }

  await staff.save()

  // Find again to return without password
  const updatedStaff = await User.findById(staffId).select('-password -refreshTokens -otpCode -otpExpiry')

  res.status(StatusCodes.OK).json({ 
    success: true, 
    message: 'Staff member updated',
    data: { staff: updatedStaff } 
  })
})

// ─── DELETE /api/admin/staff/:id ────────────────────────────────────────────
exports.deleteStaff = catchAsync(async (req, res) => {
  const staffId = req.params.id
  
  const staff = await User.findById(staffId)
  if (!staff) {
    throw new AppError('Staff member not found', StatusCodes.NOT_FOUND)
  }

  // Prevent deleting an admin account via staff management
  if (staff.role === 'admin') {
    throw new AppError('Cannot delete an admin account from here', StatusCodes.FORBIDDEN)
  }

  await User.findByIdAndDelete(staffId)

  res.status(StatusCodes.OK).json({ 
    success: true, 
    message: 'Staff member deleted completely' 
  })
})
