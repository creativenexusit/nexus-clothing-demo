const express = require('express');
const router = express.Router();
const { authenticate } = require('../../middlewares/auth');
const { getWishlist, addToWishlist, removeFromWishlist, moveToCart } = require('../../controllers/engagement/wishlist.controller');

router.use(authenticate);

router.get('/', getWishlist);
router.post('/', addToWishlist);
router.delete('/:productId', removeFromWishlist);
router.post('/:productId/move-to-cart', moveToCart);

module.exports = router;
