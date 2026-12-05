const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const QuizAttempt = require('../models/QuizAttempt');
const Course = require('../models/Course');

// @desc    Get quiz for a course
// @route   GET /api/quizzes/course/:courseId
// @access  Private (Enrolled student, Instructor, Admin)
exports.getQuizByCourse = async (req, res, next) => {
  try {
    const { courseId } = req.params;

    const quiz = await Quiz.findOne({ course: courseId }).populate({
      path: 'questions',
      select: req.user.role === 'student' ? 'questionText options.text points' : 'questionText options explanation points',
    });

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'No quiz found for this course.',
      });
    }

    // Sanitize options for students so `isCorrect` is not sent to client
    let questionsData = quiz.questions;
    if (req.user.role === 'student') {
      questionsData = quiz.questions.map((q) => ({
        _id: q._id,
        questionText: q.questionText,
        points: q.points,
        options: q.options.map((opt, idx) => ({
          index: idx,
          text: opt.text,
        })),
      }));
    }

    // Get previous attempts by student
    let previousAttempts = [];
    if (req.user.role === 'student') {
      previousAttempts = await QuizAttempt.find({
        quiz: quiz._id,
        student: req.user._id,
      }).sort({ attemptedAt: -1 });
    }

    res.json({
      success: true,
      quiz: {
        _id: quiz._id,
        title: quiz.title,
        description: quiz.description,
        course: quiz.course,
        passingScorePercentage: quiz.passingScorePercentage,
        timeLimitMinutes: quiz.timeLimitMinutes,
        totalQuestions: quiz.totalQuestions || questionsData.length,
        questions: questionsData,
      },
      previousAttempts,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit quiz answers and calculate score
// @route   POST /api/quizzes/:quizId/submit
// @access  Private (Student)
exports.submitQuiz = async (req, res, next) => {
  try {
    const { quizId } = req.params;
    const { answers } = req.body; // array of { questionId, selectedOptionIndex }
    const studentId = req.user._id;

    const quiz = await Quiz.findById(quizId).populate('questions');
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found.',
      });
    }

    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of answers.',
      });
    }

    let earnedPoints = 0;
    let totalPoints = 0;
    const detailedAnswers = [];

    quiz.questions.forEach((question) => {
      totalPoints += question.points || 1;

      const submission = answers.find(
        (a) => a.questionId.toString() === question._id.toString()
      );

      const selectedIdx = submission ? submission.selectedOptionIndex : -1;
      let isCorrect = false;

      if (
        selectedIdx >= 0 &&
        question.options[selectedIdx] &&
        question.options[selectedIdx].isCorrect
      ) {
        isCorrect = true;
        earnedPoints += question.points || 1;
      }

      // Find the correct option index for feedback
      const correctOptionIndex = question.options.findIndex((opt) => opt.isCorrect);

      detailedAnswers.push({
        questionId: question._id,
        questionText: question.questionText,
        selectedOptionIndex: selectedIdx,
        correctOptionIndex,
        isCorrect,
        explanation: question.explanation || '',
      });
    });

    const scorePercentage =
      totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
    const passed = scorePercentage >= quiz.passingScorePercentage;

    // Save attempt record
    const attempt = await QuizAttempt.create({
      student: studentId,
      quiz: quiz._id,
      course: quiz.course,
      answers: detailedAnswers.map((da) => ({
        questionId: da.questionId,
        selectedOptionIndex: da.selectedOptionIndex,
        isCorrect: da.isCorrect,
      })),
      scorePercentage,
      passed,
      totalPoints,
      earnedPoints,
    });

    res.json({
      success: true,
      message: passed
        ? 'Congratulations! You passed the quiz!'
        : 'Quiz completed. Keep reviewing and try again!',
      attemptId: attempt._id,
      scorePercentage,
      passed,
      earnedPoints,
      totalPoints,
      passingScorePercentage: quiz.passingScorePercentage,
      detailedFeedback: detailedAnswers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create or update quiz with questions
// @route   POST /api/quizzes
// @access  Private (Instructor, Admin)
exports.createOrUpdateQuiz = async (req, res, next) => {
  try {
    const {
      courseId,
      title,
      description,
      passingScorePercentage,
      timeLimitMinutes,
      questions,
    } = req.body;

    const course = await Course.findById(courseId);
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
        message: 'Not authorized to configure quizzes for this course.',
      });
    }

    let quiz = await Quiz.findOne({ course: courseId });

    if (!quiz) {
      quiz = new Quiz({
        course: courseId,
        title: title || `${course.title} Final Assessment`,
        description: description || '',
        passingScorePercentage: passingScorePercentage || 70,
        timeLimitMinutes: timeLimitMinutes || 15,
      });
    } else {
      if (title) quiz.title = title;
      if (description !== undefined) quiz.description = description;
      if (passingScorePercentage) quiz.passingScorePercentage = passingScorePercentage;
      if (timeLimitMinutes) quiz.timeLimitMinutes = timeLimitMinutes;
    }

    await quiz.save();

    // If questions provided, save them
    if (questions && Array.isArray(questions)) {
      // Clear previous questions
      await Question.deleteMany({ quiz: quiz._id });

      const questionDocs = [];
      for (const q of questions) {
        if (q.questionText && q.options && q.options.length >= 2) {
          const newQ = await Question.create({
            quiz: quiz._id,
            questionText: q.questionText,
            options: q.options,
            explanation: q.explanation || '',
            points: q.points || 1,
          });
          questionDocs.push(newQ._id);
        }
      }

      quiz.questions = questionDocs;
      quiz.totalQuestions = questionDocs.length;
      await quiz.save();
    }

    res.status(200).json({
      success: true,
      message: 'Quiz configured successfully!',
      quiz,
    });
  } catch (error) {
    next(error);
  }
};
