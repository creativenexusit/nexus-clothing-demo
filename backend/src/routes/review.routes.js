const express = require('express');
const router = express.Router();
const { authenticate } = require('../middlewares/auth');
const reviewController = require('../controllers/engagement/review.controller');

router.get('/', reviewController.getReviews);
router.post('/', authenticate, reviewController.createReview);
router.delete('/:id', authenticate, reviewController.deleteReview);
router.patch('/:id/helpful', authenticate, reviewController.markHelpful);

module.exports = router;
