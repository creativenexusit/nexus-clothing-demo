const { StatusCodes } = require('http-status-codes');
const catchAsync = require('../../utils/catchAsync');
const User = require('../../models/auth/User');
const { AppError } = require('../../utils/AppError');

// GET /api/admin/users
exports.getAllUsers = catchAsync(async (req, res) => {
  const { role, isVIP, search, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (isVIP !== undefined) filter.isVIP = isVIP === 'true';
  if (search) filter.$or = [{ name: { $regex: search, $options: 'i' } }, { phone: { $regex: search, $options: 'i' } }];
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((Number(page)-1)*Number(limit)).limit(Number(limit)).select('-refreshTokens -otpCode -otpExpiry').lean(),
    User.countDocuments(filter),
  ]);
  res.status(StatusCodes.OK).json({ success: true, data: { users, pagination: { total, page: Number(page), pages: Math.ceil(total/Number(limit)) } } });
});

// GET /api/admin/users/:id
exports.getUserDetail = catchAsync(async (req, res) => {
  const user = await User.findById(req.params.id).select('-refreshTokens -otpCode -otpExpiry');
  if (!user) throw new AppError('User not found', StatusCodes.NOT_FOUND);
  res.status(StatusCodes.OK).json({ success: true, data: { user } });
});

// PATCH /api/admin/users/:id/block
exports.blockUser = catchAsync(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isBlocked: true, refreshTokens: [] }, { new: true }).select('name phone isBlocked');
  if (!user) throw new AppError('User not found', StatusCodes.NOT_FOUND);
  res.status(StatusCodes.OK).json({ success: true, data: { user } });
});

// PATCH /api/admin/users/:id/unblock
exports.unblockUser = catchAsync(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isBlocked: false }, { new: true }).select('name phone isBlocked');
  if (!user) throw new AppError('User not found', StatusCodes.NOT_FOUND);
  res.status(StatusCodes.OK).json({ success: true, data: { user } });
});

// PATCH /api/admin/users/:id/vip
exports.tagVIP = catchAsync(async (req, res) => {
  const { isVIP } = req.body;
  const user = await User.findByIdAndUpdate(req.params.id, { isVIP }, { new: true }).select('name phone isVIP');
  if (!user) throw new AppError('User not found', StatusCodes.NOT_FOUND);
  res.status(StatusCodes.OK).json({ success: true, data: { user } });
});

// PATCH /api/admin/users/:id/role
exports.changeRole = catchAsync(async (req, res) => {
  const { role } = req.body;
  if (!['customer', 'staff', 'manager', 'admin'].includes(role)) throw new AppError('Invalid role', StatusCodes.BAD_REQUEST);
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('name phone role');
  if (!user) throw new AppError('User not found', StatusCodes.NOT_FOUND);
  res.status(StatusCodes.OK).json({ success: true, data: { user } });
});

// ─── GET /api/admin/users/fraud/list ──────────────────────────────────────────
exports.getFraudulentUsers = catchAsync(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const filter = {
    $or: [{ isFraudulent: true }, { totalCancelledOrders: { $gte: 3 } }]
  };
  
  const [users, total] = await Promise.all([
    User.find(filter).sort({ totalCancelledOrders: -1, fraudScore: -1 }).skip((Number(page)-1)*Number(limit)).limit(Number(limit)).lean(),
    User.countDocuments(filter),
  ]);
  
  res.status(StatusCodes.OK).json({ success: true, data: { users, pagination: { total, page: Number(page), pages: Math.ceil(total/Number(limit)) } } });
});

// ─── POST /api/admin/users/:id/fraud-check ────────────────────────────────────
exports.checkThirdPartyFraud = catchAsync(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', StatusCodes.NOT_FOUND);

  // Simulate 3rd Party API Call (Steadfast/RedX)
  const simulatedFraudScore = Math.floor(Math.random() * 100);
  const isFraud = simulatedFraudScore > 60 || user.totalCancelledOrders >= 3;
  
  user.fraudScore = simulatedFraudScore;
  user.isFraudulent = isFraud;
  user.fraudNotes = isFraud ? `High risk detected. 3rd party score: ${simulatedFraudScore}` : 'Safe user';
  
  await user.save({ validateBeforeSave: false });

  res.status(StatusCodes.OK).json({ success: true, message: 'Fraud check complete', data: { user } });
});
