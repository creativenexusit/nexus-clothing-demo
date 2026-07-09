const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middlewares/auth');
const {
  getCourierConfig, updateCourierConfig,
  getTrackingOrders,
  getCodOrders, markCodCollected, bookOrderWithCourier
} = require('../../controllers/admin/adminDelivery.controller');

router.use(authenticate, authorize('admin'));

// Courier Booking
router.post('/book/:id', bookOrderWithCourier);

// Courier Setup
router.get('/couriers', getCourierConfig);
router.put('/couriers', updateCourierConfig);

// Delivery Tracking
router.get('/tracking', getTrackingOrders);

// COD Management
router.get('/cod', getCodOrders);
router.patch('/cod/:id/collect', markCodCollected);

module.exports = router;
