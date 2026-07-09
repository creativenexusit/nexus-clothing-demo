const express = require('express');
const router = express.Router();
const { authenticate } = require('../../middlewares/auth');
const { getCart, addToCart, updateCartItem, removeCartItem, clearCart, applyCoupon, removeCoupon } = require('../../controllers/commerce/cart.controller');

router.use(authenticate);

router.get('/', getCart);
router.post('/add', addToCart);
router.patch('/item/:itemId', updateCartItem);
router.delete('/item/:itemId', removeCartItem);
router.delete('/clear', clearCart);
router.post('/coupon', applyCoupon);
router.delete('/coupon', removeCoupon);

module.exports = router;
