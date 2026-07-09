const express = require('express')
const router = express.Router()
const { authenticate, authorize } = require('../../middlewares/auth')
const ctrl = require('../../controllers/catalog/banner.controller')

// Public — GET /api/banners
router.get('/', ctrl.getPublicBanners)

// Admin only
router.use(authenticate, authorize('admin', 'manager'))

router.get('/admin',              ctrl.getAllBanners)
router.post('/admin',             ctrl.uploadMiddleware, ctrl.createBanner)
router.put('/admin/:id',          ctrl.uploadMiddleware, ctrl.updateBanner)
router.patch('/admin/:id/toggle', ctrl.toggleBanner)
router.delete('/admin/:id',       ctrl.deleteBanner)

module.exports = router
