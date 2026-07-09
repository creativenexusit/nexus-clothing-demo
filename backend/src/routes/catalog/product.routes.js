const express = require('express');
const router = express.Router();
const { authenticate, authorize, optionalAuth } = require('../../middlewares/auth');
const { getAllProducts, getProductBySlug, getFeaturedProducts, getNewArrivals, getRelatedProducts, incrementView } = require('../../controllers/catalog/product.controller');

// GET /api/products
router.get('/', getAllProducts);

// GET /api/products/featured
router.get('/featured', getFeaturedProducts);

// GET /api/products/new-arrivals
router.get('/new-arrivals', getNewArrivals);

// GET /api/products/:slug
router.get('/:slug', optionalAuth, getProductBySlug);

// GET /api/products/:slug/related
router.get('/:slug/related', getRelatedProducts);

// PATCH /api/products/:id/view
router.patch('/:id/view', incrementView);

module.exports = router;
