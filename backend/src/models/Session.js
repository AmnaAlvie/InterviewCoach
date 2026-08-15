const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  questionId: Number,
  question: String,
  category: String,
  answer: String,
  feedback: {
    overallScore: Number,
    strengths: [String],
    improvements: [String],
    actionableTips: [String],
    coachMessage: String,
    fallback: Boolean
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

const sessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Behavioral', 'Technical', 'General', 'Leadership']
  },
  title: {
    type: String,
    required: true
  },
  questions: [questionSchema],
  startTime: {
    type: Date,
    default: Date.now
  },
  endTime: {
    type: Date,
    default: null
  },
  duration: {
    type: Number, // seconds
    default: 0
  },
  isComplete: {
    type: Boolean,
    default: false
  },
  totalQuestions: {
    type: Number,
    default: 0
  },
  avgScore: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Calculate average score before saving
sessionSchema.pre('save', function(next) {
  if (this.questions.length > 0) {
    const totalScore = this.questions.reduce((sum, q) => sum + (q.feedback?.overallScore || 0), 0);
    this.avgScore = Math.round((totalScore / this.questions.length) * 10) / 10;
  }
  next();
});

module.exports = mongoose.model('Session', sessionSchema);