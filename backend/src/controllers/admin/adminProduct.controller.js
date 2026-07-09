const { StatusCodes } = require('http-status-codes')
const catchAsync = require('../../utils/catchAsync')
const Product = require('../../models/catalog/Product')
const Category = require('../../models/catalog/Category')
const Brand = require('../../models/catalog/Brand')
const { AppError } = require('../../utils/AppError')
const { deleteImages, formatUploadedImage } = require('../../config/cloudinary')
const { cacheGet, cacheSet, cacheDelPattern } = require('../../config/redis')

// ─── GET /api/admin/products ──────────────────────────────────────────────────
exports.getAdminProducts = catchAsync(async (req, res) => {
  const { page = 1, limit = 20, search, category, isActive } = req.query

  const skip = (Number(page) - 1) * Number(limit)

  // Build match stage — using native types to avoid CastErrors
  const { ObjectId } = require('mongoose').Types
  const matchStage = { isDeleted: false }

  if (search) {
    const matchingBrands = await Brand.find({ name: { $regex: search, $options: 'i' } }).select('_id').lean()
    const brandIds = matchingBrands.map(b => b._id)
    matchStage.$or = [
      { $text: { $search: search } },
      { brand: { $in: brandIds } }
    ]
  }
  if (category) {
    try { matchStage.category = new ObjectId(category) } catch { /* ignore invalid id */ }
  }
  if (isActive !== undefined) matchStage.isActive = isActive === 'true'

  // Use $lookup aggregation instead of populate — immune to CastErrors
  const pipeline = [
    { $match: matchStage },
    { $sort: { displayOrder: 1, createdAt: -1 } },
    { $facet: {
      products: [
        { $skip: skip },
        { $limit: Number(limit) },
        { $addFields: {
            // Convert brand/category to ObjectId safely before lookup
            _safeBrand: { $cond: [{ $eq: [{ $type: '$brand' }, 'objectId'] }, '$brand', null] },
            _safeCat: { $cond: [{ $eq: [{ $type: '$category' }, 'objectId'] }, '$category', null] },
        }},
        { $lookup: { from: 'brands', localField: '_safeBrand', foreignField: '_id', as: 'brandInfo' } },
        { $lookup: { from: 'categories', localField: '_safeCat', foreignField: '_id', as: 'categoryInfo' } },
        { $addFields: {
            brand: { $ifNull: [{ $arrayElemAt: ['$brandInfo', 0] }, null] },
            category: { $ifNull: [{ $arrayElemAt: ['$categoryInfo', 0] }, null] },
        }},
        { $project: { brandInfo: 0, categoryInfo: 0, _safeBrand: 0, _safeCat: 0 } },
      ],
      total: [{ $count: 'count' }]
    }}
  ]

  const [result] = await require('mongoose').connection.db.collection('products').aggregate(pipeline, { allowDiskUse: true }).toArray()

  const products = result?.products || []
  const total = result?.total?.[0]?.count || 0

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

// ─── POST /api/admin/products ─────────────────────────────────────────────────
exports.createProduct = catchAsync(async (req, res) => {
  let { variants, tags, ...rest } = req.body

  // Build image array from uploaded files
  const images = (req.files || []).map((file, idx) => {
    const formatted = formatUploadedImage(req, file, 'products')
    return {
      url: formatted.url,
      publicId: formatted.publicId,
      isPrimary: idx === 0,
    }
  })

  // Robust Parsing for Variants & Tags
  const parsedVariants = variants
    ? typeof variants === 'string' ? JSON.parse(variants) : variants
    : []
  
  const parsedTags = tags
    ? Array.isArray(tags) ? tags : typeof tags === 'string' ? tags.split(',').map(t => t.trim()) : []
    : []

  const product = await Product.create({
    ...rest,
    tags: parsedTags,
    images,
    variants: parsedVariants,
    createdBy: req.user._id,
  })

  await cacheDelPattern('products:*')

  res.status(StatusCodes.CREATED).json({ success: true, data: { product } })
})

// ─── PUT /api/admin/products/:id ─────────────────────────────────────────────
exports.updateProduct = catchAsync(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, isDeleted: false })
  if (!product) throw new AppError('Product not found', StatusCodes.NOT_FOUND)

  let { variants, tags, existingImages, ...rest } = req.body

  // Parse existingImages from frontend
  let parsedExistingImages = []
  if (existingImages) {
    parsedExistingImages = typeof existingImages === 'string' ? JSON.parse(existingImages) : existingImages
  }

  // Find which old images were removed by the user
  const keptImageIds = parsedExistingImages.map(i => i.publicId).filter(Boolean)
  const imagesToDelete = product.images.filter(img => img.publicId && !keptImageIds.includes(img.publicId))

  if (imagesToDelete.length > 0) {
    await deleteImages(imagesToDelete)
  }

  // Build the final array: Kept Images + New Images
  let finalImages = [...parsedExistingImages]

  if (req.files && req.files.length > 0) {
    const newImages = req.files.map((file) => {
      const formatted = formatUploadedImage(req, file, 'products')
      return {
        url: formatted.url,
        publicId: formatted.publicId,
        isPrimary: false,
      }
    })
    finalImages = [...finalImages, ...newImages]
  }

  // Ensure exactly one primary image (first one by default if none specified)
  if (finalImages.length > 0) {
    const hasPrimary = finalImages.some(img => img.isPrimary)
    if (!hasPrimary) finalImages[0].isPrimary = true
  }
  
  product.images = finalImages

  // Update allowed fields
  const allowedFields = [
    'name', 'description', 'shortDescription', 'category', 'subCategory',
    'brand', 'basePrice', 'discountedPrice', 'purchaseCost',
    'isActive', 'isFeatured', 'isNewArrival', 'metaTitle', 'metaDescription',
    'weight', 'videoUrl', 'displayOrder'
  ]

  allowedFields.forEach((field) => {
    if (rest[field] !== undefined) product[field] = rest[field]
  })

  // Handle Tags Parsing
  if (tags !== undefined) {
    product.tags = Array.isArray(tags) ? tags : typeof tags === 'string' ? tags.split(',').map(t => t.trim()) : []
  }

  // Handle Variants Parsing
  if (variants !== undefined) {
    product.variants = typeof variants === 'string' ? JSON.parse(variants) : variants
  }

  await product.save()
  await cacheDelPattern('products:*')

  res.status(StatusCodes.OK).json({ success: true, data: { product } })
})

// ─── GET /api/admin/products/:id ───────────────────────────────────────────────
exports.getAdminProductById = catchAsync(async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate('category', 'name slug')
    .populate('brand', 'name logo country')
    .select('+purchaseCost')
    .lean()
    
  if (!product) throw new AppError('Product not found', StatusCodes.NOT_FOUND)

  res.status(StatusCodes.OK).json({ success: true, data: { product } })
})

// ─── DELETE /api/admin/products/:id ──────────────────────────────────────────
// Soft delete — marks isDeleted: true, removes Cloudinary images
exports.deleteProduct = catchAsync(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, isDeleted: false })
  if (!product) throw new AppError('Product not found', StatusCodes.NOT_FOUND)

  // Remove images from Cloudinary (non-blocking)
  await deleteImages(product.images)

  // Soft delete — order history, cart snapshots remain intact
  product.isDeleted = true
  product.isActive = false
  product.deletedAt = new Date()
  await product.save()

  await cacheDelPattern('products:*')

  res.status(StatusCodes.OK).json({ success: true, message: 'Product deleted' })
})

const StockLog = require('../../models/catalog/StockLog')

// ─── PATCH /api/admin/products/:id/stock ─────────────────────────────────────
exports.updateStock = catchAsync(async (req, res) => {
  const { variantId, stockChange, reason = 'manual_adjustment', note } = req.body

  const product = await Product.findOne({ _id: req.params.id, isDeleted: false })
  if (!product) throw new AppError('Product not found', StatusCodes.NOT_FOUND)

  const variant = product.variants.id(variantId)
  if (!variant) throw new AppError('Variant not found', StatusCodes.NOT_FOUND)

  const previousStock = variant.stock
  variant.stock = Math.max(0, variant.stock + Number(stockChange))
  const newStock = variant.stock

  // Save the product
  await product.save()

  // Create Stock Log
  await StockLog.create({
    product: product._id,
    variantId,
    change: Number(stockChange),
    previousStock,
    newStock,
    reason,
    note,
    performedBy: req.user._id
  })

  res.status(StatusCodes.OK).json({ success: true, data: { variant } })
})

// ─── GET /api/admin/products/inventory/logs ───────────────────────────────────
exports.getStockLogs = catchAsync(async (req, res) => {
  const { page = 1, limit = 20, product: productId } = req.query
  const filter = {}
  if (productId) filter.product = productId

  const skip = (Number(page) - 1) * Number(limit)

  const [logs, total] = await Promise.all([
    StockLog.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('product', 'name images')
      .populate('performedBy', 'name role')
      .lean(),
    StockLog.countDocuments(filter),
  ])

  res.status(StatusCodes.OK).json({
    success: true,
    data: {
      logs,
      pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) },
    },
  })
})

// ─── PATCH /api/admin/products/:id/toggle-active ─────────────────────────────
exports.toggleActive = catchAsync(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, isDeleted: false })
  if (!product) throw new AppError('Product not found', StatusCodes.NOT_FOUND)

  product.isActive = !product.isActive
  await product.save()
  await cacheDelPattern('products:*')

  res.status(StatusCodes.OK).json({
    success: true,
    message: `Product ${product.isActive ? 'activated' : 'deactivated'}`,
    data: { isActive: product.isActive },
  })
})

// ─── DELETE /api/admin/products/:id/permanent ─────────────────────────────────
// Hard delete — only use when sure. Orders/carts are safe because data is snapshotted.
exports.permanentDelete = catchAsync(async (req, res) => {
  const product = await Product.findById(req.params.id)
  if (!product) throw new AppError('Product not found', StatusCodes.NOT_FOUND)

  // Step 1: Delete all images from Cloudinary (non-blocking, safe)
  await deleteImages(product.images)

  // Step 2: Remove product from all active wishlists (prevent broken refs)
  const Wishlist = require('../../models/engagement/Wishlist')
  await Wishlist.updateMany(
    { 'products.product': product._id },
    { $pull: { products: { product: product._id } } }
  ).catch(() => {}) // never crash server even if wishlist update fails

  // Step 3: Remove product from all active carts (carts store snapshots, but clean refs too)
  const Cart = require('../../models/commerce/Cart')
  await Cart.updateMany(
    { 'items.product': product._id },
    { $pull: { items: { product: product._id } } }
  ).catch(() => {})

  // Step 4: Hard delete from MongoDB
  // Note: Orders are SAFE — they snapshot productName, productImage, price etc.
  // So even after permanent delete, order history shows correctly.
  await product.deleteOne()

  await cacheDelPattern('products:*')

  res.status(StatusCodes.OK).json({
    success: true,
    message: 'Product permanently deleted. Order history remains intact.',
  })
})

// ─── GET /api/admin/products/dead-stock/list ──────────────────────────────────
exports.getDeadStock = catchAsync(async (req, res) => {
  const { page = 1, limit = 20 } = req.query
  
  // 30 days ago
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  const filter = {
    isDeleted: false,
    isActive: true,
    soldCount: { $lte: 0 }, // 0 sales
    createdAt: { $lt: thirtyDaysAgo } // Older than 30 days
  }

  const skip = (Number(page) - 1) * Number(limit)

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort({ createdAt: 1 }) // oldest first
      .skip(skip)
      .limit(Number(limit))
      .populate('category', 'name slug')
      .populate('brand', 'name logo country')
      .lean(),
    Product.countDocuments(filter),
  ])

  res.status(StatusCodes.OK).json({
    success: true,
    data: {
      products,
      pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) },
    },
  })
})

// ─── PATCH /api/admin/products/:id/remove-dead-stock ──────────────────────────
exports.removeDeadStock = catchAsync(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, isDeleted: false })
  if (!product) throw new AppError('Product not found', StatusCodes.NOT_FOUND)

  // Empty all stock across variants
  product.variants.forEach(v => v.stock = 0)
  // Deactivate product
  product.isActive = false

  await product.save()
  await cacheDelPattern('products:*')

  res.status(StatusCodes.OK).json({
    success: true,
    message: 'Product removed from stock and deactivated',
    data: { product },
  })
})

// ─── GET /api/admin/products/category-counts ──────────────────────────────────
exports.getCategoryCounts = catchAsync(async (req, res) => {
  // Use native aggregation with $lookup — no CastErrors possible
  const db = require('mongoose').connection.db
  const counts = await db.collection('products').aggregate([
    { $match: { isDeleted: false } },
    { $addFields: {
        _safeCat: { $cond: [{ $eq: [{ $type: '$category' }, 'objectId'] }, '$category', null] }
    }},
    { $group: { _id: '$_safeCat', count: { $sum: 1 } } },
    { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'categoryInfo' } },
    { $match: { _id: { $ne: null }, 'categoryInfo.0': { $exists: true } } },
    { $project: {
        categoryId: '$_id',
        name: { $ifNull: [{ $arrayElemAt: ['$categoryInfo.name', 0] }, 'Unknown'] },
        slug: { $ifNull: [{ $arrayElemAt: ['$categoryInfo.slug', 0] }, ''] },
        count: 1,
        _id: 0
    }}
  ]).toArray()

  res.status(StatusCodes.OK).json({ success: true, data: { counts } })
})

// ─── PATCH /api/admin/products/:id/display-order ─────────────────────────────
exports.updateDisplayOrder = catchAsync(async (req, res) => {
  const { displayOrder } = req.body
  if (displayOrder === undefined) throw new AppError('displayOrder is required', StatusCodes.BAD_REQUEST)

  const product = await Product.findOne({ _id: req.params.id, isDeleted: false })
  if (!product) throw new AppError('Product not found', StatusCodes.NOT_FOUND)

  product.displayOrder = Number(displayOrder)
  await product.save()
  
  await cacheDelPattern('products:*')

  res.status(StatusCodes.OK).json({ success: true, data: { displayOrder: product.displayOrder } })
})
