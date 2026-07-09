const express = require('express');
const router = express.Router();
const { authenticate, authorize, checkPermission } = require('../../middlewares/auth');
const {
  getProductFinancials, getPLReport, addExpense,
  getExpenses, getBatchHistory, addBatch,
} = require('../../controllers/admin/adminAccounting.controller');

router.use(authenticate, authorize('admin', 'manager', 'staff'));

router.get('/product-financials', checkPermission('finance.view'), getProductFinancials);
router.get('/pl-report', checkPermission('finance.view'), getPLReport);
router.get('/expenses', checkPermission('finance.view'), getExpenses);
router.post('/expenses', checkPermission('finance.view'), addExpense);
router.get('/batches', checkPermission('finance.view'), getBatchHistory);
router.post('/batches', checkPermission('finance.view'), addBatch);

module.exports = router;
