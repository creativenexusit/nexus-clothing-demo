const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middlewares/auth');

router.use(authenticate, authorize('admin', 'staff'));

// Staff: view only assigned orders
router.get('/', async (req, res) => {
  res.json({ success: true, data: { message: 'Staff orders - to be implemented' } });
});
router.get('/:id', async (req, res) => {
  res.json({ success: true, data: { message: 'Staff order detail - to be implemented' } });
});
router.patch('/:id/status', async (req, res) => {
  res.json({ success: true, message: 'Status updated' });
});
router.patch('/:id/tracking', async (req, res) => {
  res.json({ success: true, message: 'Tracking added' });
});

module.exports = router;
