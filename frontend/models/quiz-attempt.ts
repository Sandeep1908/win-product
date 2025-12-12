import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface IQuizAttempt extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  quizId: mongoose.Types.ObjectId
  raffleId: mongoose.Types.ObjectId
  answers: number[]
  score: number
  passed: boolean
  completedAt: Date
  createdAt: Date
}

const QuizAttemptSchema = new Schema<IQuizAttempt>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    quizId: { type: Schema.Types.ObjectId, ref: "Quiz", required: true },
    raffleId: { type: Schema.Types.ObjectId, ref: "Raffle", required: true },
    answers: [{ type: Number, required: true }],
    score: { type: Number, required: true },
    passed: { type: Boolean, required: true },
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
)

export const QuizAttempt: Model<IQuizAttempt> =
  mongoose.models.QuizAttempt || mongoose.model<IQuizAttempt>("QuizAttempt", QuizAttemptSchema)
