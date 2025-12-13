import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface IUserAchievement extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  achievementId: string
  unlockedAt: Date
  progress: number
  isCompleted: boolean
}

export interface IUserLevel extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  level: number
  xp: number
  xpToNext: number
  streakDays: number
  lastLoginDate: Date
  totalTicketsPurchased: number
  totalQuizzesPassed: number
  totalWins: number
  badges: string[]
  createdAt: Date
  updatedAt: Date
}

const UserAchievementSchema = new Schema<IUserAchievement>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    achievementId: { type: String, required: true },
    unlockedAt: { type: Date, default: Date.now },
    progress: { type: Number, default: 0 },
    isCompleted: { type: Boolean, default: false }
  },
  { timestamps: true }
)

const UserLevelSchema = new Schema<IUserLevel>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    level: { type: Number, default: 1 },
    xp: { type: Number, default: 0 },
    xpToNext: { type: Number, default: 100 },
    streakDays: { type: Number, default: 0 },
    lastLoginDate: { type: Date, default: Date.now },
    totalTicketsPurchased: { type: Number, default: 0 },
    totalQuizzesPassed: { type: Number, default: 0 },
    totalWins: { type: Number, default: 0 },
    badges: [{ type: String }]
  },
  { timestamps: true }
)

UserAchievementSchema.index({ userId: 1, achievementId: 1 }, { unique: true })
UserLevelSchema.index({ userId: 1 })
UserLevelSchema.index({ level: -1, xp: -1 })

export const UserAchievement: Model<IUserAchievement> = 
  mongoose.models.UserAchievement || mongoose.model<IUserAchievement>("UserAchievement", UserAchievementSchema)

export const UserLevel: Model<IUserLevel> = 
  mongoose.models.UserLevel || mongoose.model<IUserLevel>("UserLevel", UserLevelSchema)