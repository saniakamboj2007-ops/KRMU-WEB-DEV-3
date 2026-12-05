const express = require('express');
const router = express.Router();
const {
  getReviewsByCourse,
  addReview,
} = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/course/:courseId', getReviewsByCourse);
router.post('/course/:courseId', protect, authorize('student', 'admin'), addReview);

module.exports = router;
