import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface IQuizQuestion {
  question: string
  options: string[]
  correctAnswer: number
  explanation?: string
  difficulty: 'easy' | 'medium' | 'hard'
  category: string
}

export interface IQuiz extends Document {
  _id: mongoose.Types.ObjectId
  raffleId?: mongoose.Types.ObjectId
  title: string
  category: 'general' | 'sports' | 'entertainment' | 'science' | 'history' | 'geography' | 'technology'
  difficulty: 'easy' | 'medium' | 'hard'
  questions: IQuizQuestion[]
  passingScore: number
  timeLimit: number
  attemptsAllowed: number
  isActive: boolean
  isTemplate: boolean
  createdBy?: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const QuizSchema = new Schema<IQuiz>(
  {
    raffleId: { type: Schema.Types.ObjectId, ref: "Raffle" },
    title: { type: String, required: true },
    category: { 
      type: String, 
      enum: ['general', 'sports', 'entertainment', 'science', 'history', 'geography', 'technology'],
      default: 'general'
    },
    difficulty: { 
      type: String, 
      enum: ['easy', 'medium', 'hard'],
      default: 'medium'
    },
    questions: [
      {
        question: { type: String, required: true },
        options: [{ type: String, required: true }],
        correctAnswer: { type: Number, required: true },
        explanation: String,
        difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
        category: { type: String, default: 'general' }
      },
    ],
    passingScore: { type: Number, default: 70 },
    timeLimit: { type: Number, default: 60 },
    attemptsAllowed: { type: Number, default: 3 },
    isActive: { type: Boolean, default: true },
    isTemplate: { type: Boolean, default: false },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true },
)

QuizSchema.index({ category: 1, difficulty: 1, isActive: 1 })
QuizSchema.index({ raffleId: 1 }, { unique: true, sparse: true })

export const Quiz: Model<IQuiz> = mongoose.models.Quiz || mongoose.model<IQuiz>("Quiz", QuizSchema)
