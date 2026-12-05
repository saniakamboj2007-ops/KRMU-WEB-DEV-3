const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const Certificate = require('../models/Certificate');

// @desc    Enroll in a course
// @route   POST /api/enrollments/enroll/:courseId
// @access  Private (Student)
exports.enrollCourse = async (req, res, next) => {
  try {
    const courseId = req.params.courseId;
    const studentId = req.user._id;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    if (course.status !== 'published') {
      return res.status(400).json({
        success: false,
        message: 'This course is not available for enrollment.',
      });
    }

    // Check if already enrolled
    let enrollment = await Enrollment.findOne({
      student: studentId,
      course: courseId,
    });

    if (enrollment) {
      return res.status(400).json({
        success: false,
        message: 'You are already enrolled in this course.',
        enrollment,
      });
    }

    // Find the first lesson in the course to set as lastAccessedLesson
    const firstLesson = await Lesson.findOne({ course: courseId }).sort({ order: 1 });

    enrollment = await Enrollment.create({
      student: studentId,
      course: courseId,
      progressPercentage: 0,
      lastAccessedLesson: firstLesson ? firstLesson._id : null,
    });

    // Increment course totalEnrollments
    course.totalEnrollments = (course.totalEnrollments || 0) + 1;
    await course.save();

    res.status(201).json({
      success: true,
      message: 'Successfully enrolled in course!',
      enrollment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all courses enrolled by logged-in student
// @route   GET /api/enrollments/my-courses
// @access  Private (Student)
exports.getMyCourses = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user._id })
      .populate({
        path: 'course',
        select: 'title slug thumbnail category instructor totalLessons totalDuration level',
        populate: [
          { path: 'category', select: 'name slug icon' },
          { path: 'instructor', select: 'name avatar' },
        ],
      })
      .populate('lastAccessedLesson', 'title order')
      .populate('certificate', 'certificateId issueDate')
      .sort({ updatedAt: -1 });

    // Format for student dashboard
    const courses = enrollments
      .filter((e) => e.course) // filter out deleted courses
      .map((e) => ({
        enrollmentId: e._id,
        course: e.course,
        progressPercentage: e.progressPercentage,
        isCompleted: e.isCompleted,
        completedLessonsCount: e.completedLessons ? e.completedLessons.length : 0,
        enrolledAt: e.enrolledAt,
        completedAt: e.completedAt,
        lastAccessedLesson: e.lastAccessedLesson,
        certificate: e.certificate,
      }));

    res.json({
      success: true,
      count: courses.length,
      enrollments: courses,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get complete learning room data for enrolled course
// @route   GET /api/enrollments/:courseId/learn
// @access  Private (Enrolled Student, Instructor, Admin)
exports.getCourseLearnData = async (req, res, next) => {
  try {
    const courseId = req.params.courseId;
    const userId = req.user._id;

    const course = await Course.findById(courseId)
      .populate('category', 'name slug')
      .populate('instructor', 'name avatar headline')
      .populate({
        path: 'modules',
        options: { sort: { order: 1 } },
        populate: {
          path: 'lessons',
          options: { sort: { order: 1 } },
        },
      });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    // Check enrollment if student
    let enrollment = await Enrollment.findOne({
      course: courseId,
      student: userId,
    }).populate('certificate');

    // Instructors and Admins can preview lessons without enrollment
    const isOwnerOrAdmin =
      course.instructor._id.toString() === userId.toString() ||
      req.user.role === 'admin';

    if (!enrollment && !isOwnerOrAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You must be enrolled in this course to access lessons.',
      });
    }

    const completedLessonIds = enrollment
      ? enrollment.completedLessons.map((cl) => cl.lesson.toString())
      : [];

    res.json({
      success: true,
      course,
      enrollment: enrollment || null,
      completedLessonIds,
      progressPercentage: enrollment ? enrollment.progressPercentage : 100,
      isCompleted: enrollment ? enrollment.isCompleted : false,
      certificate: enrollment ? enrollment.certificate : null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark a lesson as completed
// @route   POST /api/enrollments/:courseId/complete-lesson
// @access  Private (Student)
exports.completeLesson = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const { lessonId } = req.body;
    const studentId = req.user._id;

    if (!lessonId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide lessonId.',
      });
    }

    const enrollment = await Enrollment.findOne({
      course: courseId,
      student: studentId,
    });

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment record not found.',
      });
    }

    // Check if lesson is already marked completed
    const alreadyCompleted = enrollment.completedLessons.some(
      (cl) => cl.lesson.toString() === lessonId.toString()
    );

    if (!alreadyCompleted) {
      enrollment.completedLessons.push({
        lesson: lessonId,
        completedAt: new Date(),
      });
    }

    enrollment.lastAccessedLesson = lessonId;

    // Calculate total lessons in this course
    const totalLessons = await Lesson.countDocuments({ course: courseId });
    const completedCount = enrollment.completedLessons.length;

    const progressPercentage =
      totalLessons > 0 ? Math.min(100, Math.round((completedCount / totalLessons) * 100)) : 100;

    enrollment.progressPercentage = progressPercentage;

    if (progressPercentage >= 100 && !enrollment.isCompleted) {
      enrollment.isCompleted = true;
      enrollment.completedAt = new Date();
    }

    await enrollment.save();

    res.json({
      success: true,
      message: 'Lesson marked as completed!',
      progressPercentage: enrollment.progressPercentage,
      isCompleted: enrollment.isCompleted,
      completedLessonsCount: enrollment.completedLessons.length,
      totalLessons,
    });
  } catch (error) {
    next(error);
  }
};
