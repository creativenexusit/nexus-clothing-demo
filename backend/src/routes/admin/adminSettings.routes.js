/**
 * adminSettings.routes.js — DEPRECATED / LEGACY STUB
 *
 * All settings routes are now handled by:
 *   routes/system/settings.routes.js
 * which is mounted at BOTH:
 *   GET  /api/settings           (public)
 *   PUT  /api/admin/settings/*   (admin-protected)
 *
 * This file is intentionally empty to avoid conflicts.
 * Do NOT add routes here — use routes/system/settings.routes.js instead.
 */
const express = require('express');
const router = express.Router();
module.exports = router;
