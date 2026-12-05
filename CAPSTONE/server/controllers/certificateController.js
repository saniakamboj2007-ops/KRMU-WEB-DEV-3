const Certificate = require('../models/Certificate');
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const crypto = require('crypto');

// @desc    Generate certificate upon course completion
// @route   POST /api/certificates/generate/:courseId
// @access  Private (Student)
exports.generateCertificate = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user._id;

    const enrollment = await Enrollment.findOne({
      student: studentId,
      course: courseId,
    }).populate('course');

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment record not found for this course.',
      });
    }

    // Check if certificate already generated
    const existingCert = await Certificate.findOne({
      student: studentId,
      course: courseId,
    });

    if (existingCert) {
      return res.json({
        success: true,
        message: 'Certificate already issued!',
        certificate: existingCert,
      });
    }

    // Check if course lessons are fully completed (100%)
    if (enrollment.progressPercentage < 100 && !enrollment.isCompleted) {
      return res.status(400).json({
        success: false,
        message: `Course progress is at ${enrollment.progressPercentage}%. You must complete all lessons to earn your certificate.`,
      });
    }

    // Check if course has a quiz and whether student has passed it
    const quiz = await Quiz.findOne({ course: courseId });
    if (quiz) {
      const passedAttempt = await QuizAttempt.findOne({
        quiz: quiz._id,
        student: studentId,
        passed: true,
      });

      if (!passedAttempt) {
        return res.status(400).json({
          success: false,
          message: 'You must pass the course assessment quiz to earn your certificate.',
        });
      }
    }

    const course = await Course.findById(courseId).populate('instructor');
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    // Generate unique Certificate ID
    const yearMonth = new Date().toISOString().slice(0, 7).replace('-', '');
    const randomHex = crypto.randomBytes(3).toString('hex').toUpperCase();
    const certificateId = `CERT-${yearMonth}-${randomHex}`;

    const certificate = await Certificate.create({
      certificateId,
      student: studentId,
      course: courseId,
      enrollment: enrollment._id,
      studentName: req.user.name,
      courseName: course.title,
      instructorName: course.instructor ? course.instructor.name : 'EduFlow Faculty',
      issueDate: new Date(),
      verificationUrl: `/verify-certificate/${certificateId}`,
    });

    // Link certificate to enrollment
    enrollment.certificate = certificate._id;
    await enrollment.save();

    res.status(201).json({
      success: true,
      message: 'Certificate earned and issued successfully!',
      certificate,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get certificate details by certificateId (Public verification)
// @route   GET /api/certificates/:certificateId
// @access  Public
exports.getCertificateById = async (req, res, next) => {
  try {
    const { certificateId } = req.params;

    const certificate = await Certificate.findOne({ certificateId })
      .populate('student', 'name avatar email')
      .populate({
        path: 'course',
        select: 'title subtitle category thumbnail level',
        populate: { path: 'category', select: 'name' },
      });

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Invalid certificate identifier. No verification record found.',
      });
    }

    res.json({
      success: true,
      certificate,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all certificates earned by logged-in student
// @route   GET /api/certificates/my-certificates
// @access  Private (Student)
exports.getMyCertificates = async (req, res, next) => {
  try {
    const certificates = await Certificate.find({ student: req.user._id })
      .populate({
        path: 'course',
        select: 'title thumbnail category totalDuration',
        populate: { path: 'category', select: 'name' },
      })
      .sort({ issueDate: -1 });

    res.json({
      success: true,
      count: certificates.length,
      certificates,
    });
  } catch (error) {
    next(error);
  }
};
