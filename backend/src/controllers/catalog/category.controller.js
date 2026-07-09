const { StatusCodes } = require('http-status-codes')
const catchAsync = require('../../utils/catchAsync')
const Category = require('../../models/catalog/Category')
const { AppError } = require('../../utils/AppError')
const { deleteImage, formatUploadedImage } = require('../../config/cloudinary')
const { cacheGet, cacheSet, cacheDelPattern } = require('../../config/redis')

// ─── GET /api/categories ──────────────────────────────────────────────────────
exports.getCategories = catchAsync(async (req, res) => {
  const cached = await cacheGet('categories:all')
  if (cached) return res.json({ success: true, data: { categories: cached } })

  const categories = await Category.find({ isActive: true, isDeleted: false })
    .sort({ sortOrder: 1 })
    .lean()

  await cacheSet('categories:all', categories, 600)
  res.status(StatusCodes.OK).json({ success: true, data: { categories } })
})

// ─── GET /api/categories/tree ─────────────────────────────────────────────────
exports.getCategoryTree = catchAsync(async (req, res) => {
  const cached = await cacheGet('categories:tree')
  if (cached) return res.json({ success: true, data: { tree: cached } })

  const categories = await Category.find({ isActive: true, isDeleted: false })
    .sort({ sortOrder: 1 })
    .lean()

  // Build parent-child tree
  const map = {}
  const roots = []
  categories.forEach((c) => { map[String(c._id)] = { ...c, children: [] } })
  categories.forEach((c) => {
    if (c.parent) {
      map[String(c.parent)]?.children.push(map[String(c._id)])
    } else {
      roots.push(map[String(c._id)])
    }
  })

  await cacheSet('categories:tree', roots, 600)
  res.status(StatusCodes.OK).json({ success: true, data: { tree: roots } })
})

// ─── GET /api/categories/:slug ────────────────────────────────────────────────
exports.getCategoryBySlug = catchAsync(async (req, res) => {
  const category = await Category.findOne({
    slug: req.params.slug,
    isActive: true,
    isDeleted: false,
  })
  if (!category) throw new AppError('Category not found', StatusCodes.NOT_FOUND)
  res.status(StatusCodes.OK).json({ success: true, data: { category } })
})

// ─── POST /api/categories (admin) ─────────────────────────────────────────────
exports.createCategory = catchAsync(async (req, res) => {
  const data = { ...req.body }
  if (req.file) {
    data.image = formatUploadedImage(req, req.file, 'categories')
  }
  const category = await Category.create(data)
  await cacheDelPattern('categories:*')
  res.status(StatusCodes.CREATED).json({ success: true, data: { category } })
})

// ─── PUT /api/categories/:id (admin) ─────────────────────────────────────────
exports.updateCategory = catchAsync(async (req, res) => {
  const category = await Category.findOne({ _id: req.params.id, isDeleted: false })
  if (!category) throw new AppError('Category not found', StatusCodes.NOT_FOUND)

  // If new image uploaded → delete old from Cloudinary/Local
  if (req.file) {
    if (category.image?.publicId) await deleteImage(category.image.publicId, 'categories')
    category.image = formatUploadedImage(req, req.file, 'categories')
  }

  const allowed = ['name', 'description', 'parent', 'isActive', 'sortOrder']
  allowed.forEach((f) => { if (req.body[f] !== undefined) category[f] = req.body[f] })

  await category.save()
  await cacheDelPattern('categories:*')
  res.status(StatusCodes.OK).json({ success: true, data: { category } })
})

// ─── DELETE /api/categories/:id (admin) — SOFT DELETE ────────────────────────
exports.deleteCategory = catchAsync(async (req, res) => {
  const category = await Category.findOne({ _id: req.params.id, isDeleted: false })
  if (!category) throw new AppError('Category not found', StatusCodes.NOT_FOUND)

  // Unlink category from all products (set to null) — prevents cascade crashes
  const mongoose = require('mongoose')
  const db = mongoose.connection.db
  const unlinkResult = await db.collection('products').updateMany(
    { category: category._id },
    { $set: { category: null } }
  )

  // Remove image from Cloudinary/Local
  if (category.image?.publicId) await deleteImage(category.image.publicId, 'categories')

  // Soft delete
  category.isDeleted = true
  category.isActive = false
  category.deletedAt = new Date()
  await category.save()

  await cacheDelPattern('categories:*')
  res.status(StatusCodes.OK).json({
    success: true,
    message: `Category deleted. ${unlinkResult.modifiedCount} product(s) unlinked.`,
  })
})
