const express = require('express')
const router = express.Router()
const { authenticate, authorize } = require('../../middlewares/auth')
const staffController = require('../../controllers/admin/adminStaff.controller')

// Require authentication and 'admin' or 'manager' role
router.use(authenticate)
router.use(authorize('admin', 'manager'))

router.route('/')
  .get(staffController.getAllStaff)
  .post(staffController.createStaff)

router.route('/:id')
  .put(staffController.updateStaff)
  .delete(staffController.deleteStaff)

module.exports = router
