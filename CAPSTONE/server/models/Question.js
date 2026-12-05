const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    quiz: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },
    questionText: {
      type: String,
      required: [true, 'Please provide question text'],
      trim: true,
    },
    options: [
      {
        text: {
          type: String,
          required: [true, 'Option text is required'],
        },
        isCorrect: {
          type: Boolean,
          default: false,
        },
      },
    ],
    explanation: {
      type: String,
      default: '',
    },
    points: {
      type: Number,
      default: 1,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Question', questionSchema);
