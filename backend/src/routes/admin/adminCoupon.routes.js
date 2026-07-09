const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middlewares/auth');
const { getCoupons, createCoupon, updateCoupon, deleteCoupon } = require('../../controllers/admin/adminCoupon.controller');

router.use(authenticate, authorize('admin'));

router.route('/').get(getCoupons).post(createCoupon);
router.route('/:id').put(updateCoupon).delete(deleteCoupon);

module.exports = router;
