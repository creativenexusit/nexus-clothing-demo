const express = require('express');
const router = express.Router();
const { authenticate } = require('../../middlewares/auth');
const { getProfile, updateProfile, addAddress, updateAddress, deleteAddress, setDefaultAddress } = require('../../controllers/users/user.controller');

router.use(authenticate);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/addresses', addAddress);
router.put('/addresses/:id', updateAddress);
router.delete('/addresses/:id', deleteAddress);
router.patch('/addresses/:id/default', setDefaultAddress);

module.exports = router;
