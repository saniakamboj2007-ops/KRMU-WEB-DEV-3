const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Certificate = require('../models/Certificate');
const Category = require('../models/Category');

// @desc    Get admin platform stats
// @route   GET /api/admin/stats
// @access  Private (Admin)
exports.getAdminStats = async (req, res, next) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalInstructors = await User.countDocuments({ role: 'instructor' });
    const totalUsers = await User.countDocuments();

    const totalCourses = await Course.countDocuments();
    const publishedCourses = await Course.countDocuments({ status: 'published' });
    const pendingCourses = await Course.countDocuments({ status: 'pending' });
    const draftCourses = await Course.countDocuments({ status: 'draft' });

    const totalEnrollments = await Enrollment.countDocuments();
    const totalCertificates = await Certificate.countDocuments();
    const totalCategories = await Category.countDocuments();

    // Calculate approximate platform revenue
    const courses = await Course.find({ status: 'published' });
    let totalRevenue = 0;
    courses.forEach((c) => {
      totalRevenue += (c.price || 0) * (c.totalEnrollments || 0);
    });

    // Recent registered users
    const recentUsers = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(5);

    // Recent enrollments
    const recentEnrollments = await Enrollment.find()
      .populate('student', 'name email avatar')
      .populate('course', 'title price')
      .sort({ enrolledAt: -1 })
      .limit(5);

    res.json({
      success: true,
      stats: {
        totalStudents,
        totalInstructors,
        totalUsers,
        totalCourses,
        publishedCourses,
        pendingCourses,
        draftCourses,
        totalEnrollments,
        totalCertificates,
        totalCategories,
        totalRevenue,
      },
      recentUsers,
      recentEnrollments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users with search, role filter & pagination
// @route   GET /api/admin/users
// @access  Private (Admin)
exports.getAllUsers = async (req, res, next) => {
  try {
    const { search, role, status, page = 1, limit = 15 } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    if (role && role !== 'all') {
      query.role = role;
    }

    if (status && status !== 'all') {
      query.isActive = status === 'active';
    }

    const skip = (Number(page) - 1) * Number(limit);
    const totalUsers = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      count: users.length,
      total: totalUsers,
      totalPages: Math.ceil(totalUsers / Number(limit)) || 1,
      currentPage: Number(page),
      users,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user role
// @route   PUT /api/admin/users/:id/role
// @access  Private (Admin)
exports.updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;

    if (!['student', 'instructor', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role specified.',
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    user.role = role;
    await user.save();

    res.json({
      success: true,
      message: `User role updated to ${role} successfully.`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle user active/deactivated status
// @route   PUT /api/admin/users/:id/toggle-status
// @access  Private (Admin)
exports.toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own admin account.',
      });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.json({
      success: true,
      message: `User account has been ${user.isActive ? 'activated' : 'deactivated'}.`,
      isActive: user.isActive,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get courses pending approval
// @route   GET /api/admin/courses/pending
// @access  Private (Admin)
exports.getPendingCourses = async (req, res, next) => {
  try {
    const courses = await Course.find({ status: 'pending' })
      .populate('instructor', 'name email avatar')
      .populate('category', 'name')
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

// @desc    Approve or reject course status
// @route   PUT /api/admin/courses/:id/status
// @access  Private (Admin)
exports.updateCourseStatus = async (req, res, next) => {
  try {
    const { status, rejectionReason } = req.body;

    if (!['published', 'rejected', 'draft', 'pending'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status provided.',
      });
    }

    const course = await Course.findById(req.params.id).populate('instructor', 'name email');
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    course.status = status;
    if (status === 'rejected' && rejectionReason) {
      course.rejectionReason = rejectionReason;
    } else if (status === 'published') {
      course.rejectionReason = '';
    }

    await course.save();

    res.json({
      success: true,
      message: `Course has been marked as ${status}.`,
      course,
    });
  } catch (error) {
    next(error);
  }
};
