const { StatusCodes } = require('http-status-codes');
const catchAsync = require('../../utils/catchAsync');
const Wishlist = require('../../models/engagement/Wishlist');
const Cart = require('../../models/commerce/Cart');
const Product = require('../../models/catalog/Product');
const { AppError } = require('../../utils/AppError');

// GET /api/wishlist
exports.getWishlist = catchAsync(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id })
    .populate('products.product', 'name images basePrice discountedPrice averageRating isActive');
  res.status(StatusCodes.OK).json({ success: true, data: { wishlist: wishlist || { products: [] } } });
});

// POST /api/wishlist
exports.addToWishlist = catchAsync(async (req, res) => {
  const { productId } = req.body;
  const product = await Product.findById(productId);
  if (!product) throw new AppError('Product not found', StatusCodes.NOT_FOUND);
  await Wishlist.findOneAndUpdate({ user: req.user._id }, { $addToSet: { products: { product: productId } } }, { upsert: true });
  await Product.findByIdAndUpdate(productId, { $inc: { wishlistCount: 1 } });
  res.status(StatusCodes.OK).json({ success: true, message: 'Added to wishlist' });
});

// DELETE /api/wishlist/:productId
exports.removeFromWishlist = catchAsync(async (req, res) => {
  await Wishlist.findOneAndUpdate({ user: req.user._id }, { $pull: { products: { product: req.params.productId } } });
  await Product.findByIdAndUpdate(req.params.productId, { $inc: { wishlistCount: -1 } });
  res.status(StatusCodes.OK).json({ success: true, message: 'Removed from wishlist' });
});

// POST /api/wishlist/:productId/move-to-cart
exports.moveToCart = catchAsync(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) throw new AppError('Product not found', StatusCodes.NOT_FOUND);
  const variant = product.variants[0];
  if (!variant) throw new AppError('No variant found', StatusCodes.BAD_REQUEST);
  await Wishlist.findOneAndUpdate({ user: req.user._id }, { $pull: { products: { product: req.params.productId } } });
  const unitPrice = product.discountedPrice || product.basePrice;
  let cart = await Cart.findOne({ user: req.user._id }) || new Cart({ user: req.user._id, items: [] });
  cart.items.push({ product: product._id, variantId: variant._id, size: variant.size, color: variant.color, quantity: 1, unitPrice, totalPrice: unitPrice });
  await cart.save();
  res.status(StatusCodes.OK).json({ success: true, message: 'Moved to cart' });
});
