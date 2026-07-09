const express = require('express');
const router = express.Router();
const { authenticate } = require('../../middlewares/auth');
const { getReviews, createReview, deleteReview, markHelpful } = require('../../controllers/engagement/review.controller');

router.get('/', getReviews);
router.post('/', authenticate, createReview);
router.delete('/:id', authenticate, deleteReview);
router.patch('/:id/helpful', authenticate, markHelpful);

module.exports = router;
