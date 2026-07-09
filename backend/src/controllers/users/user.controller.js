const { StatusCodes } = require('http-status-codes');
const catchAsync = require('../../utils/catchAsync');
const User = require('../../models/auth/User');
const { AppError } = require('../../utils/AppError');

// GET /api/users/profile
exports.getProfile = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id).select('-refreshTokens -otpCode -otpExpiry -otpAttempts');
  if (!user) throw new AppError('User not found', StatusCodes.NOT_FOUND);
  res.status(StatusCodes.OK).json({ success: true, data: { user } });
});

// PUT /api/users/profile
exports.updateProfile = catchAsync(async (req, res) => {
  const { name, email } = req.body;
  const user = await User.findByIdAndUpdate(req.user._id, { name, email }, { new: true, runValidators: true }).select('-refreshTokens -otpCode -otpExpiry');
  res.status(StatusCodes.OK).json({ success: true, data: { user } });
});

// POST /api/users/addresses
exports.addAddress = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (req.body.isDefault) user.addresses.forEach(a => { a.isDefault = false; });
  user.addresses.push(req.body);
  await user.save();
  res.status(StatusCodes.CREATED).json({ success: true, data: { addresses: user.addresses } });
});

// PUT /api/users/addresses/:id
exports.updateAddress = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.id);
  if (!address) throw new AppError('Address not found', StatusCodes.NOT_FOUND);
  Object.assign(address, req.body);
  await user.save();
  res.status(StatusCodes.OK).json({ success: true, data: { addresses: user.addresses } });
});

// DELETE /api/users/addresses/:id
exports.deleteAddress = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses = user.addresses.filter(a => a._id.toString() !== req.params.id);
  await user.save();
  res.status(StatusCodes.OK).json({ success: true, data: { addresses: user.addresses } });
});

// PATCH /api/users/addresses/:id/default
exports.setDefaultAddress = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.setDefaultAddress(req.params.id);
  await user.save();
  res.status(StatusCodes.OK).json({ success: true, data: { addresses: user.addresses } });
});
