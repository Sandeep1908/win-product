import mongoose, { Schema, type Document, type Model } from "mongoose"
import bcrypt from "bcryptjs"

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId
  name: string
  email: string
  password: string
  phone?: string
  avatar?: string
  dateOfBirth?: Date
  state?: string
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
  kycStatus?: "not_submitted" | "pending" | "verified" | "rejected"
  kyc?: {
    panNumber?: string
    aadhaarNumber?: string
    address?: string
    city?: string
    state?: string
    pincode?: string
    status?: "pending" | "verified" | "rejected"
    submittedAt?: Date
    verifiedAt?: Date
    rejectedAt?: Date
    rejectionReason?: string
  }
  acceptedTerms?: boolean
  acceptedTermsAt?: Date
  lastLoginAt?: Date
  loginAttempts?: number
  lockUntil?: Date
  createdAt: Date
  updatedAt: Date
  comparePassword(candidatePassword: string): Promise<boolean>
  isLocked(): boolean
  incLoginAttempts(): Promise<void>
  resetLoginAttempts(): Promise<void>
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 8 },
    phone: { type: String, trim: true },
    avatar: { type: String },
    dateOfBirth: { type: Date },
    state: { type: String, trim: true },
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
    kycStatus: { 
      type: String, 
      enum: ["not_submitted", "pending", "verified", "rejected"], 
      default: "not_submitted" 
    },
    kyc: {
      panNumber: { type: String },
      aadhaarNumber: { type: String },
      address: { type: String },
      city: { type: String },
      state: { type: String },
      pincode: { type: String },
      status: { type: String, enum: ["pending", "verified", "rejected"] },
      submittedAt: { type: Date },
      verifiedAt: { type: Date },
      rejectedAt: { type: Date },
      rejectionReason: { type: String }
    },
    acceptedTerms: { type: Boolean, default: false },
    acceptedTermsAt: { type: Date },
    lastLoginAt: { type: Date },
    loginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date }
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

UserSchema.methods.isLocked = function (): boolean {
  return !!(this.lockUntil && this.lockUntil > Date.now())
}

UserSchema.methods.incLoginAttempts = async function (): Promise<void> {
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $unset: { loginAttempts: 1, lockUntil: 1 }
    })
  }
  
  const updates: any = { $inc: { loginAttempts: 1 } }
  
  if (this.loginAttempts + 1 >= 5 && !this.isLocked()) {
    updates.$set = {
      lockUntil: Date.now() + 2 * 60 * 60 * 1000 // 2 hours
    }
  }
  
  return this.updateOne(updates)
}

UserSchema.methods.resetLoginAttempts = async function (): Promise<void> {
  return this.updateOne({
    $unset: { loginAttempts: 1, lockUntil: 1 },
    $set: { lastLoginAt: new Date() }
  })
}

export const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>("User", UserSchema)
