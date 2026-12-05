const express = require('express');
const router = express.Router();
const {
  getQuizByCourse,
  submitQuiz,
  createOrUpdateQuiz,
} = require('../controllers/quizController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/course/:courseId', protect, getQuizByCourse);
router.post('/:quizId/submit', protect, authorize('student', 'admin'), submitQuiz);
router.post('/', protect, authorize('instructor', 'admin'), createOrUpdateQuiz);

module.exports = router;
