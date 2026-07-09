const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middlewares/auth');
const { getLogs, getLogStats } = require('../../controllers/admin/adminLogs.controller');

router.use(authenticate, authorize('admin', 'owner'));

router.get('/', getLogs);
router.get('/stats', getLogStats);

module.exports = router;
