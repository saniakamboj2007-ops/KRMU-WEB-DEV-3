const express = require('express');
const router = express.Router();
const {
  enrollCourse,
  getMyCourses,
  getCourseLearnData,
  completeLesson,
} = require('../controllers/enrollmentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/enroll/:courseId', protect, authorize('student', 'admin'), enrollCourse);
router.get('/my-courses', protect, authorize('student', 'admin'), getMyCourses);
router.get('/:courseId/learn', protect, getCourseLearnData);
router.post('/:courseId/complete-lesson', protect, authorize('student', 'admin'), completeLesson);

module.exports = router;
