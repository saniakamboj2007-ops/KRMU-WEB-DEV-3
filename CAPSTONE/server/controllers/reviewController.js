const Review = require('../models/Review');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

// @desc    Get reviews for a course
// @route   GET /api/reviews/course/:courseId
// @access  Public
exports.getReviewsByCourse = async (req, res, next) => {
  try {
    const { courseId } = req.params;

    const reviews = await Review.find({ course: courseId })
      .populate('student', 'name avatar')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add review for a course
// @route   POST /api/reviews/course/:courseId
// @access  Private (Student)
exports.addReview = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const { rating, comment } = req.body;
    const studentId = req.user._id;

    if (!rating || !comment) {
      return res.status(400).json({
        success: false,
        message: 'Please provide rating and comment.',
      });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    // Verify enrollment
    const isEnrolled = await Enrollment.findOne({
      student: studentId,
      course: courseId,
    });

    if (!isEnrolled) {
      return res.status(403).json({
        success: false,
        message: 'You can only review courses you are enrolled in.',
      });
    }

    // Check if already reviewed
    const existingReview = await Review.findOne({
      student: studentId,
      course: courseId,
    });

    if (existingReview) {
      existingReview.rating = rating;
      existingReview.comment = comment;
      await existingReview.save();
    } else {
      await Review.create({
        course: courseId,
        student: studentId,
        rating: Number(rating),
        comment,
      });
    }

    // Recalculate average rating
    const allReviews = await Review.find({ course: courseId });
    const avg =
      allReviews.reduce((sum, item) => sum + item.rating, 0) / allReviews.length;

    course.averageRating = Number(avg.toFixed(1));
    course.totalReviews = allReviews.length;
    await course.save();

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully!',
      averageRating: course.averageRating,
      totalReviews: course.totalReviews,
    });
  } catch (error) {
    next(error);
  }
};
