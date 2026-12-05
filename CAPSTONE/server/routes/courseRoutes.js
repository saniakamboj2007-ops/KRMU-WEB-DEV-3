const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const {
  getCourses,
  getFeaturedCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  addModule,
  addLesson,
  updateLesson,
  deleteLesson,
} = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Optional auth middleware so public visitor or logged-in student can both call getCourseById
const optionalAuth = async (req, res, next) => {
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'super_secret_capstone_jwt_key_2026_elearning_platform'
      );
      req.user = await User.findById(decoded.id).select('-password');
    } catch (e) {
      // Ignore token failure for public routes
    }
  }
  next();
};

router.get('/', getCourses);
router.get('/featured', getFeaturedCourses);
router.get('/:id', optionalAuth, getCourseById);

router.post('/', protect, authorize('instructor', 'admin'), createCourse);
router.put('/:id', protect, authorize('instructor', 'admin'), updateCourse);
router.delete('/:id', protect, authorize('instructor', 'admin'), deleteCourse);

router.post('/:id/modules', protect, authorize('instructor', 'admin'), addModule);
router.post('/:id/lessons', protect, authorize('instructor', 'admin'), addLesson);
router.put('/lessons/:lessonId', protect, authorize('instructor', 'admin'), updateLesson);
router.delete('/lessons/:lessonId', protect, authorize('instructor', 'admin'), deleteLesson);

module.exports = router;
