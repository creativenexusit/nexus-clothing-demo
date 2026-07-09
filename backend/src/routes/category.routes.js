const express = require('express');
const router = express.Router();
router.get('/', async (req, res) => res.json({ success: true, data: [] }));
router.get('/tree', async (req, res) => res.json({ success: true, data: [] }));
router.post('/', async (req, res) => res.json({ success: true }));
router.put('/:id', async (req, res) => res.json({ success: true }));
router.delete('/:id', async (req, res) => res.json({ success: true }));
module.exports = router;
