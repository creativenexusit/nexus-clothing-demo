const express = require('express');
const router = express.Router();
const { authenticate, authorize, checkPermission } = require('../../middlewares/auth');
const { getAllOrders, getAdminOrderDetail, updateOrderStatus, updateBulkOrderStatus, assignStaff, createManualOrder, getReturnedOrders, processReturn, updateOrderItem } = require('../../controllers/admin/adminOrder.controller');

router.use(authenticate, authorize('admin', 'manager', 'staff'));

router.get('/', checkPermission('orders.view'), getAllOrders);
router.post('/', checkPermission('orders.manage'), createManualOrder);
router.get('/returns/list', checkPermission('orders.view'), getReturnedOrders);
router.get('/:id', checkPermission('orders.view'), getAdminOrderDetail);
router.patch('/bulk-status', checkPermission('orders.manage'), updateBulkOrderStatus);
router.patch('/:id/status', checkPermission('orders.manage'), updateOrderStatus);
router.patch('/:id/items/:itemId', checkPermission('orders.manage'), updateOrderItem);
router.patch('/:id/assign', checkPermission('orders.manage'), assignStaff);
router.patch('/:id/return-process', checkPermission('orders.manage'), processReturn);

module.exports = router;
