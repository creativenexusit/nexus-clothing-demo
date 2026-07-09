const express = require('express')
const router = express.Router()
const brandController = require('../../controllers/admin/adminBrand.controller')
const { authenticate, authorize } = require('../../middlewares/auth')
const { uploadSystem } = require('../../config/cloudinary')

// All routes are protected and restricted to admin/staff
router.use(authenticate, authorize('admin', 'staff', 'owner'))

router.route('/')
  .get(brandController.getAdminBrands)
  .post(uploadSystem.single('logo'), brandController.createBrand)

router.route('/:id')
  .put(uploadSystem.single('logo'), brandController.updateBrand)
  .delete(brandController.deleteBrand)

module.exports = router
