const { StatusCodes } = require('http-status-codes');
const catchAsync = require('../../utils/catchAsync');
const Coupon = require('../../models/commerce/Coupon');
const { AppError } = require('../../utils/AppError');

// GET /api/admin/coupons
exports.getCoupons = catchAsync(async (req, res) => {
  const coupons = await Coupon.find()
    .sort({ createdAt: -1 })
    .populate('createdBy', 'name')
    .lean();
  res.status(StatusCodes.OK).json({ success: true, data: { coupons } });
});

// POST /api/admin/coupons
exports.createCoupon = catchAsync(async (req, res) => {
  const { code, description, discountType, discountValue, maxDiscount, minOrderAmount, maxUses, maxUsesPerUser, expiresAt, isActive } = req.body;
  if (!code || !discountType || !discountValue || !expiresAt) {
    throw new AppError('Code, discountType, discountValue, and expiresAt are required', StatusCodes.BAD_REQUEST);
  }
  const existing = await Coupon.findOne({ code: code.toUpperCase() });
  if (existing) throw new AppError('Coupon code already exists', StatusCodes.CONFLICT);

  const coupon = await Coupon.create({
    code, description, discountType, discountValue,
    maxDiscount: maxDiscount || null,
    minOrderAmount: minOrderAmount || 0,
    maxUses: maxUses || null,
    maxUsesPerUser: maxUsesPerUser || 1,
    expiresAt,
    isActive: isActive !== undefined ? isActive : true,
    createdBy: req.user._id,
  });
  res.status(StatusCodes.CREATED).json({ success: true, data: { coupon } });
});

// PUT /api/admin/coupons/:id
exports.updateCoupon = catchAsync(async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!coupon) throw new AppError('Coupon not found', StatusCodes.NOT_FOUND);
  res.status(StatusCodes.OK).json({ success: true, data: { coupon } });
});

// DELETE /api/admin/coupons/:id
exports.deleteCoupon = catchAsync(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) throw new AppError('Coupon not found', StatusCodes.NOT_FOUND);
  res.status(StatusCodes.OK).json({ success: true, message: 'Coupon deleted' });
});
