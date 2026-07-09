const express = require('express')
const router = express.Router()
const { authenticate, authorize, checkPermission } = require('../../middlewares/auth')
const { uploadProduct } = require('../../config/cloudinary')
const {
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  updateStock,
  toggleActive,
  permanentDelete,
  getDeadStock,
  removeDeadStock,
  getAdminProductById,
  getCategoryCounts,
  updateDisplayOrder,
  getStockLogs
} = require('../../controllers/admin/adminProduct.controller')

router.use(authenticate, authorize('admin', 'manager', 'staff'))

// GET /api/admin/products/inventory/logs
router.get('/inventory/logs', checkPermission('inventory.manage'), getStockLogs)

// GET  /api/admin/products
router.get('/', checkPermission('products.view'), getAdminProducts)

// GET /api/admin/products/dead-stock/list
router.get('/dead-stock/list', checkPermission('inventory.manage'), getDeadStock)

// GET /api/admin/products/category-counts
router.get('/category-counts', checkPermission('products.view'), getCategoryCounts)

// GET /api/admin/products/:id
router.get('/:id', checkPermission('products.view'), getAdminProductById)

// POST /api/admin/products
router.post('/', checkPermission('products.manage'), uploadProduct.array('images', 6), createProduct)

// PUT  /api/admin/products/:id
router.put('/:id', checkPermission('products.manage'), uploadProduct.array('images', 6), updateProduct)

// DELETE /api/admin/products/:id  → Soft delete (safe, keeps Mongoose doc)
router.delete('/:id', checkPermission('products.manage'), deleteProduct)

// DELETE /api/admin/products/:id/permanent → Hard delete (cleans Cloudinary + refs)
router.delete('/:id/permanent', checkPermission('products.manage'), permanentDelete)

// PATCH /api/admin/products/:id/stock
router.patch('/:id/stock', checkPermission('inventory.manage'), updateStock)

// PATCH /api/admin/products/:id/toggle-active
router.patch('/:id/toggle-active', checkPermission('products.manage'), toggleActive)

// PATCH /api/admin/products/:id/remove-dead-stock
router.patch('/:id/remove-dead-stock', checkPermission('inventory.manage'), removeDeadStock)

// PATCH /api/admin/products/:id/display-order
router.patch('/:id/display-order', checkPermission('products.manage'), updateDisplayOrder)

module.exports = router
