const express = require('express');
const router = express.Router();
const { authenticate, optionalAuth } = require('../middlewares/auth');

// Product controllers (to be implemented in Phase 2)
const {
  getAllProducts, getProductBySlug, getFeaturedProducts,
  getNewArrivals, getRelatedProducts, incrementView,
} = require('../controllers/product.controller');

// Public routes
router.get('/', getAllProducts);                     // with filters, search, sort, pagination
router.get('/featured', getFeaturedProducts);
router.get('/new-arrivals', getNewArrivals);
router.get('/:slug', optionalAuth, getProductBySlug);
router.get('/:slug/related', getRelatedProducts);
router.patch('/:id/view', incrementView);

module.exports = router;
