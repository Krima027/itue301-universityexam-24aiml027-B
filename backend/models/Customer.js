/*
 * models/Customer.js
 * ------------------
 * Mongoose schema for registered users.
 *
 * Collection name: Customer  (exact name required by exam)
 * Roles: customer | agent | admin
 */

import mongoose from 'mongoose'

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },

    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,     // always stored as lowercase
      trim: true,
    },

    password: {
      type: String,
      required: [true, 'Password is required'],
      select: false,       // never returned in queries by default
    },

    phone: {
      type: String,
      trim: true,
    },

    role: {
      type: String,
      enum: ['customer', 'agent', 'admin'],
      default: 'customer', // registration always assigns customer
    },
  },
  { timestamps: true }     // adds createdAt and updatedAt
)

// Exact collection name: Customer
export default mongoose.model('Customer', customerSchema)
