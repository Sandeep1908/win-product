import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface IQuizQuestion {
  question: string
  options: string[]
  correctAnswer: number
}

export interface IQuiz extends Document {
  _id: mongoose.Types.ObjectId
  raffleId: mongoose.Types.ObjectId
  questions: IQuizQuestion[]
  passingScore: number
  timeLimit: number
  attemptsAllowed: number
  createdAt: Date
  updatedAt: Date
}

const QuizSchema = new Schema<IQuiz>(
  {
    raffleId: { type: Schema.Types.ObjectId, ref: "Raffle", required: true, unique: true },
    questions: [
      {
        question: { type: String, required: true },
        options: [{ type: String, required: true }],
        correctAnswer: { type: Number, required: true },
      },
    ],
    passingScore: { type: Number, default: 70 },
    timeLimit: { type: Number, default: 60 },
    attemptsAllowed: { type: Number, default: 3 },
  },
  { timestamps: true },
)

export const Quiz: Model<IQuiz> = mongoose.models.Quiz || mongoose.model<IQuiz>("Quiz", QuizSchema)
