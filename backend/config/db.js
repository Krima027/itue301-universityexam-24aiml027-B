/*
 * config/db.js
 * ------------
 * Connects to MongoDB using MONGO_URI from .env.
 * Called once in server.js at startup.
 */

import mongoose from 'mongoose'

export async function connectDB() {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI)
    console.log(`MongoDB connected: ${conn.connection.host}`)
  } catch (err) {
    console.error(`MongoDB connection error: ${err.message}`)
    process.exit(1)   // Exit process — app cannot run without DB
  }
}
