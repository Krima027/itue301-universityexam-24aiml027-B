/*
 * controllers/hubController.js
 * -----------------------------
 * Handles:
 *   GET   /api/v1/hubs       – list all hubs (public, cached in Task 5)
 *   PATCH /api/v1/hubs/:id   – update a hub (agent/admin only)
 */

import Hub from '../models/Hub.js'

// ── GET /api/v1/hubs ──────────────────────────────────────────────────────────
export async function getHubs(req, res, next) {
  try {
    const hubs = await Hub.find().sort({ city: 1 })

    return res.status(200).json({
      success: true,
      count: hubs.length,
      hubs,
    })
  } catch (err) {
    next(err)
  }
}

// ── PATCH /api/v1/hubs/:id ────────────────────────────────────────────────────
export async function updateHub(req, res, next) {
  try {
    const { id } = req.params

    // Only allow updating specific fields
    const { name, city, pincode, isOperational } = req.body

    const hub = await Hub.findByIdAndUpdate(
      id,
      { name, city, pincode, isOperational },
      { new: true, runValidators: true }   // return updated doc + validate
    )

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      })
    }

    /*
     * Task 5: cache.del('hubs:all') goes here after the update.
     * The cache import and invalidation will be added in Task 5.
     */

    return res.status(200).json({
      success: true,
      hub,
    })
  } catch (err) {
    next(err)
  }
}
