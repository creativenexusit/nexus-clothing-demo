const express = require('express')
const router = express.Router()
const { authenticate, authorize } = require('../../middlewares/auth')
const { uploadCategory } = require('../../config/cloudinary')
const {
  getCategories,
  getCategoryTree,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../../controllers/catalog/category.controller')

// Public routes
router.get('/', getCategories)
router.get('/tree', getCategoryTree)
router.get('/:slug', getCategoryBySlug)

// Admin only
router.post('/', authenticate, authorize('admin'), uploadCategory.single('image'), createCategory)
router.put('/:id', authenticate, authorize('admin'), uploadCategory.single('image'), updateCategory)
router.delete('/:id', authenticate, authorize('admin'), deleteCategory)

module.exports = router
