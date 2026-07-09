const express = require('express');
const router = express.Router();
const { authenticate } = require('../middlewares/auth');
router.post('/validate', authenticate, async (req, res) => res.json({ success: true }));
module.exports = router;
