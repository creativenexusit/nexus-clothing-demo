const express = require('express');
const router = express.Router();
const { authenticate, optionalAuth } = require('../middlewares/auth');
const {
  placeOrder, getMyOrders, getOrderDetail, cancelOrder, requestReturn,
} = require('../controllers/order.controller');

router.post('/', optionalAuth, placeOrder);
router.get('/:id', optionalAuth, getOrderDetail);

// All other routes require authentication
router.use(authenticate);

router.get('/', getMyOrders);
router.patch('/:id/cancel', cancelOrder);
router.post('/:id/return', requestReturn);

module.exports = router;
