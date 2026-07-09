const express = require('express');
const router = express.Router();
const { authenticate } = require('../middlewares/auth');
router.use(authenticate);
router.get('/', async (req, res) => res.json({ success: true, data: [] }));
router.post('/', async (req, res) => res.json({ success: true }));
router.delete('/:productId', async (req, res) => res.json({ success: true }));
router.post('/:productId/move-to-cart', async (req, res) => res.json({ success: true }));
module.exports = router;
