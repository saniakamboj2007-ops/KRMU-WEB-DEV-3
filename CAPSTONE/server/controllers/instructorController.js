const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Review = require('../models/Review');

// @desc    Get instructor dashboard statistics
// @route   GET /api/instructor/stats
// @access  Private (Instructor, Admin)
exports.getInstructorStats = async (req, res, next) => {
  try {
    const instructorId = req.user._id;

    const courses = await Course.find({ instructor: instructorId });
    const courseIds = courses.map((c) => c._id);

    const totalCourses = courses.length;
    const publishedCourses = courses.filter((c) => c.status === 'published').length;
    const pendingCourses = courses.filter((c) => c.status === 'pending').length;

    // Total enrollments across instructor courses
    const totalEnrollments = await Enrollment.countDocuments({
      course: { $in: courseIds },
    });

    // Total completed enrollments
    const totalCompletions = await Enrollment.countDocuments({
      course: { $in: courseIds },
      isCompleted: true,
    });

    // Average rating
    const reviews = await Review.find({ course: { $in: courseIds } });
    const totalReviews = reviews.length;
    const avgRating =
      totalReviews > 0
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1)
        : 0;

    // Estimated revenue (sum of course price * enrollments)
    let estimatedRevenue = 0;
    courses.forEach((c) => {
      estimatedRevenue += (c.price || 0) * (c.totalEnrollments || 0);
    });

    // Recent enrollments breakdown
    const recentEnrollments = await Enrollment.find({ course: { $in: courseIds } })
      .populate('student', 'name email avatar')
      .populate('course', 'title thumbnail')
      .sort({ enrolledAt: -1 })
      .limit(6);

    res.json({
      success: true,
      stats: {
        totalCourses,
        publishedCourses,
        pendingCourses,
        totalEnrollments,
        totalCompletions,
        totalReviews,
        averageRating: Number(avgRating),
        estimatedRevenue,
      },
      recentEnrollments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all courses authored by instructor
// @route   GET /api/instructor/courses
// @access  Private (Instructor, Admin)
exports.getInstructorCourses = async (req, res, next) => {
  try {
    const instructorId = req.user._id;

    const courses = await Course.find({ instructor: instructorId })
      .populate('category', 'name slug')
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      count: courses.length,
      courses,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get enrolled students across instructor's courses
// @route   GET /api/instructor/students
// @access  Private (Instructor, Admin)
exports.getEnrolledStudents = async (req, res, next) => {
  try {
    const instructorId = req.user._id;

    const courses = await Course.find({ instructor: instructorId }).select('_id');
    const courseIds = courses.map((c) => c._id);

    const enrollments = await Enrollment.find({ course: { $in: courseIds } })
      .populate('student', 'name email avatar')
      .populate('course', 'title thumbnail')
      .sort({ enrolledAt: -1 });

    const students = enrollments.map((e) => ({
      enrollmentId: e._id,
      student: e.student,
      course: e.course,
      enrolledAt: e.enrolledAt,
      progressPercentage: e.progressPercentage,
      isCompleted: e.isCompleted,
      completedAt: e.completedAt,
    }));

    res.json({
      success: true,
      count: students.length,
      students,
    });
  } catch (error) {
    next(error);
  }
};
