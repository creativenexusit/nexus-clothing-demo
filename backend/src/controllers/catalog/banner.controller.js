const { StatusCodes } = require('http-status-codes')
const catchAsync = require('../../utils/catchAsync')
const { AppError } = require('../../utils/AppError')
const Banner = require('../../models/catalog/Banner')
const multer = require('multer')
const path = require('path')
const fs = require('fs')

// ─── Multer setup (local disk, same pattern as existing uploads) ──────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../../../public/uploads/banners')
    fs.mkdirSync(dir, { recursive: true })
    cb(null, dir)
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, `banner-${Date.now()}${ext}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) return cb(new AppError('Only images allowed', 400))
    cb(null, true)
  },
})

exports.uploadMiddleware = upload.single('image')

// ─── Helper: build image URL ──────────────────────────────────────────────────
const buildImageUrl = (req, filename) =>
  `${req.protocol}://${req.get('host')}/uploads/banners/${filename}`

// ─── GET /api/banners (public) ────────────────────────────────────────────────
exports.getPublicBanners = catchAsync(async (req, res) => {
  const banners = await Banner.find({ isActive: true }).sort('position').lean()
  res.status(StatusCodes.OK).json({ success: true, data: { banners } })
})

// ─── GET /api/admin/banners (admin - all) ─────────────────────────────────────
exports.getAllBanners = catchAsync(async (req, res) => {
  const banners = await Banner.find().sort('position').lean()
  res.status(StatusCodes.OK).json({ success: true, data: { banners } })
})

// ─── POST /api/admin/banners ──────────────────────────────────────────────────
exports.createBanner = catchAsync(async (req, res) => {
  const { title, subtitle, btnText, btnLink, bgColor, textColor, position, isActive } = req.body

  const image = {}
  if (req.file) {
    image.url = buildImageUrl(req, req.file.filename)
    image.publicId = req.file.filename
  }

  const banner = await Banner.create({
    title, subtitle, btnText, btnLink,
    image, bgColor, textColor,
    position: position ?? 0,
    isActive: isActive !== undefined ? isActive : true,
  })

  res.status(StatusCodes.CREATED).json({ success: true, message: 'Banner created', data: { banner } })
})

// ─── PUT /api/admin/banners/:id ───────────────────────────────────────────────
exports.updateBanner = catchAsync(async (req, res) => {
  const banner = await Banner.findById(req.params.id)
  if (!banner) throw new AppError('Banner not found', 404)

  const { title, subtitle, btnText, btnLink, bgColor, textColor, position, isActive } = req.body

  if (title !== undefined)    banner.title    = title
  if (subtitle !== undefined) banner.subtitle = subtitle
  if (btnText !== undefined)  banner.btnText  = btnText
  if (btnLink !== undefined)  banner.btnLink  = btnLink
  if (bgColor !== undefined)  banner.bgColor  = bgColor
  if (textColor !== undefined)banner.textColor= textColor
  if (position !== undefined) banner.position = position
  if (isActive !== undefined) banner.isActive = isActive

  // Replace image if new file uploaded
  if (req.file) {
    // Delete old file if local
    if (banner.image?.publicId) {
      const oldPath = path.join(__dirname, '../../../public/uploads/banners', banner.image.publicId)
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath)
    }
    banner.image = {
      url: buildImageUrl(req, req.file.filename),
      publicId: req.file.filename,
    }
  }

  await banner.save()
  res.status(StatusCodes.OK).json({ success: true, message: 'Banner updated', data: { banner } })
})

// ─── PATCH /api/admin/banners/:id/toggle ─────────────────────────────────────
exports.toggleBanner = catchAsync(async (req, res) => {
  const banner = await Banner.findById(req.params.id)
  if (!banner) throw new AppError('Banner not found', 404)
  banner.isActive = !banner.isActive
  await banner.save()
  res.status(StatusCodes.OK).json({ success: true, message: 'Banner toggled', data: { banner } })
})

// ─── DELETE /api/admin/banners/:id ───────────────────────────────────────────
exports.deleteBanner = catchAsync(async (req, res) => {
  const banner = await Banner.findById(req.params.id)
  if (!banner) throw new AppError('Banner not found', 404)

  // Delete image file if local
  if (banner.image?.publicId) {
    const imgPath = path.join(__dirname, '../../../public/uploads/banners', banner.image.publicId)
    if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath)
  }

  await banner.deleteOne()
  res.status(StatusCodes.OK).json({ success: true, message: 'Banner deleted' })
})
