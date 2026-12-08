/*
 * models/Parcel.js
 * ----------------
 * Mongoose schema for parcels booked through the system.
 *
 * Collection name: Parcel
 * Compound index: { customerId: 1, createdAt: -1 }  (exam requirement)
 */

import mongoose from 'mongoose'

const parcelSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      required: true,
      unique: true,        // e.g. SP-20240001
    },

    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',     // references Customer collection
      required: true,
    },

    originHubId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hub',          // references Hub collection
      required: true,
    },

    destinationCity: {
      type: String,
      required: [true, 'Destination city is required'],
      trim: true,
    },

    weightKg: {
      type: Number,
      required: [true, 'Weight is required'],
      min: [0.1, 'Weight must be at least 0.1 kg'],
      max: [30, 'Weight cannot exceed 30 kg'],
    },

    serviceType: {
      type: String,
      enum: ['standard', 'express'],
      default: 'standard',
    },

    charge: {
      type: Number,
      min: [0, 'Charge cannot be negative'],
    },

    status: {
      type: String,
      enum: ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'],
      default: 'booked',
    },
  },
  { timestamps: true }
)

// Compound index: sort a customer's parcels newest first (exam requirement)
parcelSchema.index({ customerId: 1, createdAt: -1 })

// Exact collection name: Parcel
export default mongoose.model('Parcel', parcelSchema)
