const express = require('express');
const router = express.Router();
const {
  getInstructorStats,
  getInstructorCourses,
  getEnrolledStudents,
} = require('../controllers/instructorController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('instructor', 'admin'));

router.get('/stats', getInstructorStats);
router.get('/courses', getInstructorCourses);
router.get('/students', getEnrolledStudents);

module.exports = router;
