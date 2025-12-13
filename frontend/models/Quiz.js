import mongoose from 'mongoose'

const QuestionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: [{ type: String, required: true }],
  correctAnswer: { type: Number, required: true },
  explanation: String,
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' }
})

const QuizSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['general', 'sports', 'entertainment', 'science', 'history', 'geography'],
    required: true 
  },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
  questions: [QuestionSchema],
  timeLimit: { type: Number, default: 300 }, // seconds
  passingScore: { type: Number, default: 70 }, // percentage
  maxAttempts: { type: Number, default: 3 },
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
})

const QuizAttemptSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
  raffleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Raffle' },
  answers: [{ questionIndex: Number, selectedAnswer: Number }],
  score: { type: Number, required: true },
  passed: { type: Boolean, required: true },
  timeSpent: { type: Number, required: true }, // seconds
  completedAt: { type: Date, default: Date.now },
  ipAddress: String
})

QuizAttemptSchema.index({ userId: 1, quizId: 1, completedAt: -1 })

export const Quiz = mongoose.models.Quiz || mongoose.model('Quiz', QuizSchema)
export const QuizAttempt = mongoose.models.QuizAttempt || mongoose.model('QuizAttempt', QuizAttemptSchema)