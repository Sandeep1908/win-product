import mongoose, { Schema, type Document, type Model } from "mongoose"
import bcrypt from "bcryptjs"

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId
  name: string
  email: string
  password: string
  phone?: string
  avatar?: string
  address?: {
    street: string
    city: string
    state: string
    postalCode: string
    country: string
  }
  verified: boolean
  verificationToken?: string
  resetPasswordToken?: string
  resetPasswordExpires?: Date
  role: "user" | "admin"
  isPremium: boolean
  premiumExpiresAt?: Date
  premiumTier?: "basic" | "pro" | "elite"
  referredBy?: mongoose.Types.ObjectId
  referralCode?: string
  referralCount: number
  referralEarnings: number
  pushSubscription?: any
  createdAt: Date
  updatedAt: Date
  comparePassword(candidatePassword: string): Promise<boolean>
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 8 },
    phone: { type: String, trim: true },
    avatar: { type: String },
    address: {
      street: { type: String },
      city: { type: String },
      state: { type: String },
      postalCode: { type: String },
      country: { type: String, default: "India" }
    },
    verified: { type: Boolean, default: false },
    verificationToken: { type: String },
    resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    isPremium: { type: Boolean, default: false },
    premiumExpiresAt: { type: Date },
    premiumTier: { type: String, enum: ["basic", "pro", "elite"] },
    referredBy: { type: Schema.Types.ObjectId, ref: "User" },
    referralCode: { type: String, unique: true, sparse: true },
    referralCount: { type: Number, default: 0 },
    referralEarnings: { type: Number, default: 0 },
    pushSubscription: { type: Schema.Types.Mixed },
  },
  { timestamps: true },
)

UserSchema.pre("save", async function () {
  if (!this.isModified("password")) return
  const salt = await bcrypt.genSalt(12)
  this.password = await bcrypt.hash(this.password, salt)
})

UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password)
}

export const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>("User", UserSchema)
