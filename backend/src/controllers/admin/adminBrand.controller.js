const { StatusCodes } = require('http-status-codes')
const catchAsync = require('../../utils/catchAsync')
const Brand = require('../../models/catalog/Brand')
const Product = require('../../models/catalog/Product')
const { AppError } = require('../../utils/AppError')
const { deleteImages, formatUploadedImage } = require('../../config/cloudinary')

// ─── GET /api/admin/brands ────────────────────────────────────────────────────
exports.getAdminBrands = catchAsync(async (req, res) => {
  const brands = await Brand.find().sort({ displayOrder: 1, name: 1 }).lean()
  
  // Optional: Count products per brand for analytics
  const brandsWithCounts = await Promise.all(brands.map(async (brand) => {
    const count = await Product.countDocuments({ brand: brand._id, isDeleted: false })
    return { ...brand, productCount: count }
  }))

  res.status(StatusCodes.OK).json({ success: true, data: { brands: brandsWithCounts } })
})

// ─── POST /api/admin/brands ───────────────────────────────────────────────────
exports.createBrand = catchAsync(async (req, res) => {
  const { name, country, displayOrder } = req.body
  
  let logo = { url: null, publicId: null }
  if (req.file) {
    const formatted = formatUploadedImage(req, req.file, 'brands')
    logo = { url: formatted.url, publicId: formatted.publicId }
  }

  const brand = await Brand.create({
    name,
    country: country || 'Bangladesh',
    displayOrder: displayOrder || 0,
    logo
  })

  res.status(StatusCodes.CREATED).json({ success: true, data: { brand } })
})

// ─── PUT /api/admin/brands/:id ────────────────────────────────────────────────
exports.updateBrand = catchAsync(async (req, res) => {
  const brand = await Brand.findById(req.params.id)
  if (!brand) throw new AppError('Brand not found', StatusCodes.NOT_FOUND)

  const { name, country, displayOrder, isActive } = req.body

  if (req.file) {
    if (brand.logo?.publicId) {
      await deleteImages([{ publicId: brand.logo.publicId }])
    }
    const formatted = formatUploadedImage(req, req.file, 'brands')
    brand.logo = { url: formatted.url, publicId: formatted.publicId }
  }

  brand.name = name || brand.name
  brand.country = country || brand.country
  brand.isActive = isActive !== undefined ? isActive : brand.isActive
  brand.displayOrder = displayOrder !== undefined ? displayOrder : brand.displayOrder

  await brand.save()
  res.status(StatusCodes.OK).json({ success: true, data: { brand } })
})

// ─── DELETE /api/admin/brands/:id ─────────────────────────────────────────────
exports.deleteBrand = catchAsync(async (req, res) => {
  const brand = await Brand.findById(req.params.id)
  if (!brand) throw new AppError('Brand not found', StatusCodes.NOT_FOUND)

  // Unlink brand from all products (set to null) — prevents any cascade crashes
  const unlinkResult = await Product.updateMany(
    { brand: brand._id },
    { $set: { brand: null } }
  )

  // Delete logo from Cloudinary if exists
  if (brand.logo?.publicId) {
    await deleteImages([{ publicId: brand.logo.publicId }]).catch(() => {})
  }

  await brand.deleteOne()

  res.status(StatusCodes.OK).json({
    success: true,
    message: `Brand deleted. ${unlinkResult.modifiedCount} product(s) unlinked.`,
  })
})
