const express = require('express');
const router = express.Router();
// Payment webhooks and initiation stubs
router.post('/bkash/create', async (req, res) => res.json({ success: true }));
router.post('/bkash/callback', async (req, res) => res.json({ success: true }));
router.post('/nagad/callback', async (req, res) => res.json({ success: true }));
router.post('/sslcommerz/ipn', async (req, res) => res.json({ success: true }));
module.exports = router;
