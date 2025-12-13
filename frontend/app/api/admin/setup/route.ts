import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import bcrypt from "bcryptjs"
import mongoose from "mongoose"

export async function POST() {
  try {
    await connectDB()
    
    // Check if any admin already exists
    const existingAdmin = await mongoose.connection.db.collection('admins').findOne()
    if (existingAdmin) {
      return NextResponse.json({ error: "Admin already exists" }, { status: 400 })
    }

    // Create default admin with hashed password
    const hashedPassword = await bcrypt.hash("admin123", 12)
    await mongoose.connection.db.collection('admins').insertOne({
      name: "Admin",
      email: "admin@winsphere.com",
      password: hashedPassword,
      role: "superadmin",
      createdAt: new Date(),
      updatedAt: new Date()
    })

    return NextResponse.json({ 
      success: true, 
      message: "Default admin created successfully",
      credentials: {
        email: "admin@winsphere.com",
        password: "admin123"
      }
    })
  } catch (error) {
    console.error("Admin setup error:", error)
    return NextResponse.json({ error: "Failed to create admin" }, { status: 500 })
  }
}