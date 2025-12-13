import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface IUserProfile extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  displayName: string
  bio?: string
  avatar?: string
  isPublic: boolean
  totalWins: number
  totalTickets: number
  joinedAt: Date
  lastActive: Date
  achievements: string[]
  level: number
}

export interface IFriendship extends Document {
  _id: mongoose.Types.ObjectId
  requester: mongoose.Types.ObjectId
  recipient: mongoose.Types.ObjectId
  status: 'pending' | 'accepted' | 'blocked'
  createdAt: Date
}

export interface ITestimonial extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  content: string
  rating: number
  isApproved: boolean
  isPublic: boolean
  createdAt: Date
}

const UserProfileSchema = new Schema<IUserProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    displayName: { type: String, required: true },
    bio: { type: String, maxlength: 500 },
    avatar: String,
    isPublic: { type: Boolean, default: true },
    totalWins: { type: Number, default: 0 },
    totalTickets: { type: Number, default: 0 },
    joinedAt: { type: Date, default: Date.now },
    lastActive: { type: Date, default: Date.now },
    achievements: [String],
    level: { type: Number, default: 1 }
  },
  { timestamps: true }
)

const FriendshipSchema = new Schema<IFriendship>(
  {
    requester: { type: Schema.Types.ObjectId, ref: "User", required: true },
    recipient: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: { 
      type: String, 
      enum: ['pending', 'accepted', 'blocked'],
      default: 'pending'
    }
  },
  { timestamps: true }
)

const TestimonialSchema = new Schema<ITestimonial>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true, maxlength: 1000 },
    rating: { type: Number, min: 1, max: 5, required: true },
    isApproved: { type: Boolean, default: false },
    isPublic: { type: Boolean, default: true }
  },
  { timestamps: true }
)

UserProfileSchema.index({ userId: 1 })
UserProfileSchema.index({ isPublic: 1, level: -1 })
FriendshipSchema.index({ requester: 1, recipient: 1 }, { unique: true })
FriendshipSchema.index({ recipient: 1, status: 1 })
TestimonialSchema.index({ isApproved: 1, isPublic: 1 })

export const UserProfile: Model<IUserProfile> = 
  mongoose.models.UserProfile || mongoose.model<IUserProfile>("UserProfile", UserProfileSchema)

export const Friendship: Model<IFriendship> = 
  mongoose.models.Friendship || mongoose.model<IFriendship>("Friendship", FriendshipSchema)

export const Testimonial: Model<ITestimonial> = 
  mongoose.models.Testimonial || mongoose.model<ITestimonial>("Testimonial", TestimonialSchema)