const express = require('express');
const router = express.Router();
const { authenticate } = require('../middlewares/auth');
router.use(authenticate);
router.get('/', async (req, res) => res.json({ success: true, data: [] }));
router.patch('/:id/read', async (req, res) => res.json({ success: true }));
router.patch('/read-all', async (req, res) => res.json({ success: true }));
module.exports = router;
