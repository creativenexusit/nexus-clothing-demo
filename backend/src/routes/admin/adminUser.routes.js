const express = require('express');
const router = express.Router();
const { authenticate, authorize, checkPermission } = require('../../middlewares/auth');
const { getAllUsers, getUserDetail, blockUser, unblockUser, tagVIP, changeRole, getFraudulentUsers, checkThirdPartyFraud } = require('../../controllers/admin/adminUser.controller');

router.use(authenticate, authorize('admin', 'manager', 'staff'));

router.get('/', checkPermission('customers.view'), getAllUsers);
router.get('/fraud/list', checkPermission('customers.view'), getFraudulentUsers);
router.get('/:id', checkPermission('customers.view'), getUserDetail);
router.patch('/:id/block', checkPermission('customers.manage'), blockUser);
router.patch('/:id/unblock', checkPermission('customers.manage'), unblockUser);
router.patch('/:id/vip', checkPermission('customers.manage'), tagVIP);
router.patch('/:id/role', authorize('admin'), changeRole);
router.post('/:id/fraud-check', checkPermission('customers.view'), checkThirdPartyFraud);

module.exports = router;
