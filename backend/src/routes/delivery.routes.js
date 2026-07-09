const express = require('express');
const router = express.Router();
router.post('/pathao/webhook', async (req, res) => res.json({ success: true }));
router.post('/redx/webhook', async (req, res) => res.json({ success: true }));
router.post('/steadfast/webhook', async (req, res) => res.json({ success: true }));
module.exports = router;
