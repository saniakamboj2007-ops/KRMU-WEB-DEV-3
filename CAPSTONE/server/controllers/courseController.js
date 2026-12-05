const Course = require('../models/Course');
const Category = require('../models/Category');
const Module = require('../models/Module');
const Lesson = require('../models/Lesson');
const Quiz = require('../models/Quiz');
const Enrollment = require('../models/Enrollment');

// @desc    Get all published courses with search, filters & pagination
// @route   GET /api/courses
// @access  Public
exports.getCourses = async (req, res, next) => {
  try {
    const {
      search,
      category,
      level,
      sort,
      page = 1,
      limit = 9,
    } = req.query;

    const query = { status: 'published' };

    // Search keyword in title or description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { subtitle: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    // Category filter (support category ObjectId or slug)
    if (category && category !== 'all') {
      if (category.match(/^[0-9a-fA-F]{24}$/)) {
        query.category = category;
      } else {
        const cat = await Category.findOne({ slug: category });
        if (cat) {
          query.category = cat._id;
        }
      }
    }

    // Level filter
    if (level && level !== 'all') {
      query.level = level;
    }

    // Sorting
    let sortOption = { createdAt: -1 }; // default newest
    if (sort === 'popular') {
      sortOption = { totalEnrollments: -1 };
    } else if (sort === 'rating') {
      sortOption = { averageRating: -1 };
    } else if (sort === 'price-low') {
      sortOption = { price: 1 };
    } else if (sort === 'price-high') {
      sortOption = { price: -1 };
    }

    const skip = (Number(page) - 1) * Number(limit);

    const totalCourses = await Course.countDocuments(query);
    const courses = await Course.find(query)
      .populate('category', 'name slug icon')
      .populate('instructor', 'name avatar headline')
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      count: courses.length,
      total: totalCourses,
      totalPages: Math.ceil(totalCourses / Number(limit)) || 1,
      currentPage: Number(page),
      courses,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get featured and popular courses for landing page
// @route   GET /api/courses/featured
// @access  Public
exports.getFeaturedCourses = async (req, res, next) => {
  try {
    const featured = await Course.find({ status: 'published', featured: true })
      .populate('category', 'name slug icon')
      .populate('instructor', 'name avatar headline')
      .limit(6);

    const popular = await Course.find({ status: 'published' })
      .populate('category', 'name slug icon')
      .populate('instructor', 'name avatar headline')
      .sort({ totalEnrollments: -1, averageRating: -1 })
      .limit(8);

    res.json({
      success: true,
      featured,
      popular,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single course details by ID or slug
// @route   GET /api/courses/:id
// @access  Public
exports.getCourseById = async (req, res, next) => {
  try {
    const isObjectId = req.params.id.match(/^[0-9a-fA-F]{24}$/);
    const query = isObjectId ? { _id: req.params.id } : { slug: req.params.id };

    const course = await Course.findOne(query)
      .populate('category', 'name slug icon')
      .populate('instructor', 'name avatar bio headline email')
      .populate({
        path: 'modules',
        options: { sort: { order: 1 } },
        populate: {
          path: 'lessons',
          select: 'title duration isFreePreview order videoUrl',
          options: { sort: { order: 1 } },
        },
      });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    // Check if current user is enrolled (if token present in request)
    let isEnrolled = false;
    let enrollmentData = null;

    if (req.user) {
      const enrollment = await Enrollment.findOne({
        student: req.user._id,
        course: course._id,
      });
      if (enrollment) {
        isEnrolled = true;
        enrollmentData = {
          progressPercentage: enrollment.progressPercentage,
          isCompleted: enrollment.isCompleted,
          completedLessonsCount: enrollment.completedLessons.length,
        };
      }
    }

    // Check if course has a quiz
    const quiz = await Quiz.findOne({ course: course._id }).select('_id title passingScorePercentage totalQuestions timeLimitMinutes');

    res.json({
      success: true,
      course,
      isEnrolled,
      enrollmentData,
      quiz: quiz || null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new course
// @route   POST /api/courses
// @access  Private (Instructor, Admin)
exports.createCourse = async (req, res, next) => {
  try {
    const {
      title,
      subtitle,
      description,
      category,
      price,
      level,
      language,
      thumbnail,
      learningObjectives,
      requirements,
      targetAudience,
    } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: 'Please provide course title, description, and category.',
      });
    }

    const course = await Course.create({
      title,
      subtitle: subtitle || '',
      description,
      category,
      instructor: req.user._id,
      price: price || 0,
      level: level || 'All Levels',
      language: language || 'English',
      thumbnail: thumbnail || '',
      learningObjectives: learningObjectives || [],
      requirements: requirements || [],
      targetAudience: targetAudience || [],
      status: req.user.role === 'admin' ? 'published' : 'pending',
    });

    res.status(201).json({
      success: true,
      message: 'Course created successfully!',
      course,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update course details
// @route   PUT /api/courses/:id
// @access  Private (Instructor owner, Admin)
exports.updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    // Check ownership or admin
    if (
      course.instructor.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to modify this course.',
      });
    }

    const updatableFields = [
      'title',
      'subtitle',
      'description',
      'category',
      'price',
      'level',
      'language',
      'thumbnail',
      'learningObjectives',
      'requirements',
      'targetAudience',
      'status',
      'featured',
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        course[field] = req.body[field];
      }
    });

    await course.save();

    res.json({
      success: true,
      message: 'Course updated successfully!',
      course,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete course and its modules, lessons, quizzes
// @route   DELETE /api/courses/:id
// @access  Private (Instructor owner, Admin)
exports.deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    if (
      course.instructor.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this course.',
      });
    }

    // Cascade delete lessons, modules, quizzes
    await Lesson.deleteMany({ course: course._id });
    await Module.deleteMany({ course: course._id });
    await Quiz.deleteMany({ course: course._id });
    await Enrollment.deleteMany({ course: course._id });
    await course.deleteOne();

    res.json({
      success: true,
      message: 'Course and related content deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add module to a course
// @route   POST /api/courses/:id/modules
// @access  Private (Instructor owner, Admin)
exports.addModule = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    if (
      course.instructor.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to edit this course.',
      });
    }

    const { title, description, order } = req.body;
    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Module title is required.',
      });
    }

    const existingCount = course.modules ? course.modules.length : 0;
    const moduleItem = await Module.create({
      title,
      description: description || '',
      course: course._id,
      order: order || existingCount + 1,
    });

    course.modules.push(moduleItem._id);
    await course.save();

    res.status(201).json({
      success: true,
      message: 'Module added successfully!',
      module: moduleItem,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add lesson to a module
// @route   POST /api/courses/:id/lessons
// @access  Private (Instructor owner, Admin)
exports.addLesson = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    if (
      course.instructor.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to edit this course.',
      });
    }

    const {
      moduleId,
      title,
      duration,
      videoUrl,
      content,
      resources,
      isFreePreview,
      order,
    } = req.body;

    const moduleItem = await Module.findById(moduleId);
    if (!moduleItem) {
      return res.status(404).json({
        success: false,
        message: 'Module not found.',
      });
    }

    const existingLessons = moduleItem.lessons ? moduleItem.lessons.length : 0;
    const lesson = await Lesson.create({
      title,
      course: course._id,
      module: moduleItem._id,
      duration: duration || 10,
      videoUrl: videoUrl || '',
      content: content || '',
      resources: resources || [],
      isFreePreview: isFreePreview || false,
      order: order || existingLessons + 1,
    });

    moduleItem.lessons.push(lesson._id);
    moduleItem.duration = (moduleItem.duration || 0) + (lesson.duration || 0);
    await moduleItem.save();

    // Recalculate course total lessons and duration
    course.totalLessons = (course.totalLessons || 0) + 1;
    course.totalDuration = (course.totalDuration || 0) + (lesson.duration || 0);
    await course.save();

    res.status(201).json({
      success: true,
      message: 'Lesson added successfully!',
      lesson,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update lesson
// @route   PUT /api/courses/lessons/:lessonId
// @access  Private (Instructor owner, Admin)
exports.updateLesson = async (req, res, next) => {
  try {
    const lesson = await Lesson.findById(req.params.lessonId);
    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: 'Lesson not found.',
      });
    }

    const course = await Course.findById(lesson.course);
    if (
      course.instructor.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this lesson.',
      });
    }

    const fields = ['title', 'duration', 'videoUrl', 'content', 'resources', 'isFreePreview', 'order'];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) {
        lesson[f] = req.body[f];
      }
    });

    await lesson.save();

    res.json({
      success: true,
      message: 'Lesson updated successfully!',
      lesson,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete lesson
// @route   DELETE /api/courses/lessons/:lessonId
// @access  Private (Instructor owner, Admin)
exports.deleteLesson = async (req, res, next) => {
  try {
    const lesson = await Lesson.findById(req.params.lessonId);
    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: 'Lesson not found.',
      });
    }

    const course = await Course.findById(lesson.course);
    if (
      course.instructor.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this lesson.',
      });
    }

    // Remove from module
    await Module.findByIdAndUpdate(lesson.module, {
      $pull: { lessons: lesson._id },
    });

    // Update course metrics
    course.totalLessons = Math.max(0, (course.totalLessons || 1) - 1);
    course.totalDuration = Math.max(0, (course.totalDuration || 0) - (lesson.duration || 0));
    await course.save();

    await lesson.deleteOne();

    res.json({
      success: true,
      message: 'Lesson deleted successfully!',
    });
  } catch (error) {
    next(error);
  }
};
