const express = require('express');
const router = express.Router();
const { sendOTP, verifyOTP, refreshToken, logout, getMe } = require('../controllers/auth.controller');
const { authenticate } = require('../middlewares/auth');

router.post('/send-otp', sendOTP);
router.post('/verify-otp', verifyOTP);
router.post('/refresh', refreshToken);
router.post('/logout', authenticate, logout);
router.get('/me', authenticate, getMe);

module.exports = router;
