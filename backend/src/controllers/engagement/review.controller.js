const { StatusCodes } = require('http-status-codes');
const catchAsync = require('../../utils/catchAsync');
const Review = require('../../models/engagement/Review');
const Order = require('../../models/commerce/Order');
const { AppError } = require('../../utils/AppError');

// GET /api/reviews?productId=&page=&sort=
exports.getReviews = catchAsync(async (req, res) => {
  const { productId, page = 1, limit = 10, sort = 'latest' } = req.query;
  const filter = { isApproved: true };
  if (productId) filter.product = productId;
  const sortMap = { latest: { createdAt: -1 }, rating_high: { rating: -1 }, helpful: { helpfulVotes: -1 } };
  const [reviews, total] = await Promise.all([
    Review.find(filter).sort(sortMap[sort] || { createdAt: -1 }).skip((Number(page) - 1) * Number(limit)).limit(Number(limit)).populate('user', 'name').lean(),
    Review.countDocuments(filter),
  ]);
  res.status(StatusCodes.OK).json({ success: true, data: { reviews, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } } });
});

// POST /api/reviews
exports.createReview = catchAsync(async (req, res) => {
  const { productId, orderId, rating, title, body } = req.body;
  
  const existingReview = await Review.findOne({ product: productId, user: req.user._id });
  if (existingReview) {
    throw new AppError('You have already reviewed this product', StatusCodes.BAD_REQUEST);
  }

  let isVerifiedPurchase = false;
  if (orderId) {
    const order = await Order.findOne({ _id: orderId, user: req.user._id, status: 'delivered', 'items.product': productId });
    isVerifiedPurchase = !!order;
  }
  const review = await Review.create({ product: productId, user: req.user._id, order: orderId, rating, title, body, isVerifiedPurchase });
  await review.populate('user', 'name');
  res.status(StatusCodes.CREATED).json({ success: true, data: { review } });
});

// DELETE /api/reviews/:id
exports.deleteReview = catchAsync(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new AppError('Review not found', StatusCodes.NOT_FOUND);
  
  const isAuthor = review.user.toString() === req.user._id.toString();
  const isStaff = ['admin', 'manager', 'staff'].includes(req.user.role);
  
  if (!isAuthor && !isStaff) {
    throw new AppError('Not authorized', StatusCodes.FORBIDDEN);
  }
  
  await review.deleteOne();
  res.status(StatusCodes.OK).json({ success: true, message: 'Review deleted' });
});

// PATCH /api/reviews/:id/helpful
exports.markHelpful = catchAsync(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new AppError('Review not found', StatusCodes.NOT_FOUND);
  const voted = review.votedBy.includes(req.user._id);
  if (voted) { review.votedBy.pull(req.user._id); review.helpfulVotes -= 1; }
  else { review.votedBy.push(req.user._id); review.helpfulVotes += 1; }
  await review.save();
  res.status(StatusCodes.OK).json({ success: true, data: { helpfulVotes: review.helpfulVotes } });
});
