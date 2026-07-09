const express = require('express');
const router = express.Router();
const { authenticate, authorize, checkPermission } = require('../../middlewares/auth');
const {
  getDashboardStats, getSalesAnalytics, getRevenueReport,
  getProfitReport, getCustomerAnalytics, getProductPerformance, getCampaignAnalytics,
  getDistributionAnalytics
} = require('../../controllers/admin/adminAnalytics.controller');

router.use(authenticate, authorize('admin', 'manager', 'staff'));

router.get('/dashboard', checkPermission('finance.view'), getDashboardStats);
router.get('/sales', checkPermission('finance.view'), getSalesAnalytics);
router.get('/revenue', checkPermission('finance.view'), getRevenueReport);
router.get('/profit', checkPermission('finance.view'), getProfitReport);
router.get('/customers', checkPermission('finance.view'), getCustomerAnalytics);
router.get('/products', checkPermission('finance.view'), getProductPerformance);
router.get('/campaign', checkPermission('marketing.campaigns'), getCampaignAnalytics);
router.get('/distribution', checkPermission('finance.view'), getDistributionAnalytics);

module.exports = router;
