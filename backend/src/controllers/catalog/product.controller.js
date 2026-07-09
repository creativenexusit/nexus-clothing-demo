const { StatusCodes } = require('http-status-codes')
const catchAsync = require('../../utils/catchAsync')
const Product = require('../../models/catalog/Product')
const Category = require('../../models/catalog/Category')
const { AppError } = require('../../utils/AppError')
const { cacheGet, cacheSet } = require('../../config/redis')

// ─── GET /api/products ────────────────────────────────────────────────────────
exports.getAllProducts = catchAsync(async (req, res) => {
  const {
    page = 1, limit = 12, sort = 'latest',
    category, subCategory, brand, size, color,
    minPrice, maxPrice, search,
  } = req.query

  const filter = { isActive: true, isDeleted: false }

  if (category) filter.category = category
  if (subCategory) filter.subCategory = subCategory
  if (brand) filter.brand = { $regex: brand, $options: 'i' }
  if (size) filter['variants.size'] = size
  if (color) filter['variants.color'] = { $regex: color, $options: 'i' }
  if (search) filter.$text = { $search: search }
  if (minPrice || maxPrice) {
    filter.basePrice = {}
    if (minPrice) filter.basePrice.$gte = Number(minPrice)
    if (maxPrice) filter.basePrice.$lte = Number(maxPrice)
  }

  const sortOptions = {
    latest: { displayOrder: 1, createdAt: -1 },
    price_asc: { basePrice: 1 },
    price_desc: { basePrice: -1 },
    popularity: { displayOrder: 1, soldCount: -1 },
    rating: { averageRating: -1 },
  }

  const skip = (Number(page) - 1) * Number(limit)

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort(sortOptions[sort] || sortOptions.latest)
      .skip(skip)
      .limit(Number(limit))
      .select('-purchaseCost -sizeChart.measurements')
      .populate('category', 'name slug')
      .lean(),
    Product.countDocuments(filter),
  ])

  res.status(StatusCodes.OK).json({
    success: true,
    data: {
      products,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    },
  })
})

// ─── GET /api/products/featured ───────────────────────────────────────────────
exports.getFeaturedProducts = catchAsync(async (req, res) => {
  const cached = await cacheGet('products:featured')
  if (cached) return res.json({ success: true, data: { products: cached } })

  const products = await Product.find({ isFeatured: true, isActive: true, isDeleted: false })
    .limit(8)
    .select('-purchaseCost')
    .populate('category', 'name slug')
    .lean()

  await cacheSet('products:featured', products, 300)
  res.status(StatusCodes.OK).json({ success: true, data: { products } })
})

// ─── GET /api/products/new-arrivals ───────────────────────────────────────────
exports.getNewArrivals = catchAsync(async (req, res) => {
  const products = await Product.find({ isNewArrival: true, isActive: true, isDeleted: false })
    .sort({ createdAt: -1 })
    .limit(8)
    .select('-purchaseCost')
    .lean()

  res.status(StatusCodes.OK).json({ success: true, data: { products } })
})

// ─── GET /api/products/:slug ──────────────────────────────────────────────────
exports.getProductBySlug = catchAsync(async (req, res) => {
  const product = await Product.findOne({
    slug: req.params.slug,
    isActive: true,
    isDeleted: false,
  })
    .select('-purchaseCost')
    .populate('category', 'name slug')
    .populate('subCategory', 'name slug')
    .lean()

  if (!product) throw new AppError('Product not found', StatusCodes.NOT_FOUND)

  // Non-blocking view count increment
  Product.findByIdAndUpdate(product._id, { $inc: { viewCount: 1 } }).catch(() => {})

  res.status(StatusCodes.OK).json({ success: true, data: { product } })
})

// ─── GET /api/products/:slug/related ─────────────────────────────────────────
exports.getRelatedProducts = catchAsync(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isDeleted: false })
    .select('category tags _id')
    .lean()

  if (!product) {
    return res.status(StatusCodes.OK).json({ success: true, data: { products: [] } })
  }

  const related = await Product.find({
    _id: { $ne: product._id },
    isActive: true,
    isDeleted: false,
    $or: [
      { category: product.category },
      { tags: { $in: product.tags || [] } },
    ],
  })
    .limit(6)
    .select('-purchaseCost')
    .lean()

  res.status(StatusCodes.OK).json({ success: true, data: { products: related } })
})

// ─── PATCH /api/products/:id/view ─────────────────────────────────────────────
exports.incrementView = catchAsync(async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { $inc: { viewCount: 1 } },
    { new: true, select: 'viewCount' }
  )
  if (!product) throw new AppError('Product not found', StatusCodes.NOT_FOUND)
  res.status(StatusCodes.OK).json({ success: true, data: { viewCount: product.viewCount } })
})
