import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface IQuizAttempt extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  quizId: mongoose.Types.ObjectId
  raffleId?: mongoose.Types.ObjectId
  answers: { questionIndex: number; selectedAnswer: number }[]
  score: number
  passed: boolean
  timeSpent: number
  completedAt: Date
  ipAddress?: string
  userAgent?: string
  createdAt: Date
}

const QuizAttemptSchema = new Schema<IQuizAttempt>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    quizId: { type: Schema.Types.ObjectId, ref: "Quiz", required: true },
    raffleId: { type: Schema.Types.ObjectId, ref: "Raffle" },
    answers: [{
      questionIndex: { type: Number, required: true },
      selectedAnswer: { type: Number, required: true }
    }],
    score: { type: Number, required: true },
    passed: { type: Boolean, required: true },
    timeSpent: { type: Number, required: true },
    completedAt: { type: Date, default: Date.now },
    ipAddress: String,
    userAgent: String
  },
  { timestamps: true },
)

QuizAttemptSchema.index({ userId: 1, quizId: 1, completedAt: -1 })
QuizAttemptSchema.index({ raffleId: 1, passed: 1 })

export const QuizAttempt: Model<IQuizAttempt> =
  mongoose.models.QuizAttempt || mongoose.model<IQuizAttempt>("QuizAttempt", QuizAttemptSchema)
