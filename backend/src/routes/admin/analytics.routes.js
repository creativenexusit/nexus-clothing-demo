const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middlewares/auth');
const { getDashboardStats, getSalesAnalytics, getCustomerAnalytics, getProductPerformance } = require('../../controllers/admin/analytics.controller');

router.use(authenticate, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/sales', getSalesAnalytics);
router.get('/customers', getCustomerAnalytics);
router.get('/products', getProductPerformance);

module.exports = router;
