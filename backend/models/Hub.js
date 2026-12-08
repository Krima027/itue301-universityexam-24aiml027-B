/*
 * models/Hub.js
 * -------------
 * Mongoose schema for delivery hubs (origin points for parcels).
 *
 * Collection name: Hub
 */

import mongoose from 'mongoose'

const hubSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Hub name is required'],
      trim: true,
    },

    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },

    pincode: {
      type: String,
      required: [true, 'Pincode is required'],
      match: [/^\d{6}$/, 'Pincode must be exactly 6 digits'],
    },

    isOperational: {
      type: Boolean,
      default: true,       // hubs are operational by default
    },
  },
  { timestamps: true }
)

// Exact collection name: Hub
export default mongoose.model('Hub', hubSchema)
