const express = require('express');
const router = express.Router();
const { authenticate, optionalAuth } = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const { placeOrderSchema } = require('../../validations/order.validation');
const { placeOrder, getMyOrders, getOrderDetail, cancelOrder, requestReturn } = require('../../controllers/commerce/order.controller');

// Public / Guest accessible routes
router.post('/', optionalAuth, validate(placeOrderSchema), placeOrder);
router.get('/:id', optionalAuth, getOrderDetail);

// Authenticated customer routes
router.use(authenticate);
router.get('/', getMyOrders);
router.patch('/:id/cancel', cancelOrder);
router.post('/:id/return', requestReturn);

module.exports = router;
