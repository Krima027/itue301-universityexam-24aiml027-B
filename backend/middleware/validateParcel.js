/*
 * middleware/validateParcel.js
 * ----------------------------
 * Validates the request body for POST /api/v1/parcels.
 * Runs BEFORE the database call to catch bad input early.
 *
 * Rules:
 *   destinationCity – must be a non-empty string
 *   weightKg        – must be a number
 *   serviceType     – must be "standard" or "express"
 *
 * Returns 400 with descriptive messages if validation fails.
 */

export function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body
  const errors = []

  // Rule 1: destinationCity must be non-empty
  if (!destinationCity || typeof destinationCity !== 'string' || !destinationCity.trim()) {
    errors.push('destinationCity is required and must be a non-empty string.')
  }

  // Rule 2: weightKg must be a number
  if (weightKg === undefined || weightKg === null || isNaN(Number(weightKg))) {
    errors.push('weightKg is required and must be a number.')
  }

  // Rule 3: serviceType must be standard or express
  if (!['standard', 'express'].includes(serviceType)) {
    errors.push('serviceType must be "standard" or "express".')
  }

  // If any errors, return 400 before hitting the database
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors.join(' '),
    })
  }

  next()
}
