/*
 * controllers/parcelController.js
 * --------------------------------
 * Handles:
 *   POST  /api/v1/parcels              – book a parcel
 *   GET   /api/v1/parcels/my           – get customer's own parcels
 *   PATCH /api/v1/parcels/:id/cancel   – cancel a booked parcel
 *   PATCH /api/v1/parcels/:id/status   – update parcel status (agent only)
 *
 * Business rules enforced here:
 *   - Charge calculated on backend (never trusted from client)
 *   - Origin hub must exist and be operational
 *   - trackingId generated uniquely
 *   - Cancellation: only owner, only "booked" status
 *   - Status transitions: booked → in-transit → out-for-delivery → delivered
 */

import Parcel from '../models/Parcel.js'
import Hub from '../models/Hub.js'
import Customer from '../models/Customer.js'
import parcelEvents from '../events/parcelEvents.js'

// Valid one-directional status flow (exam requirement)
const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered']

/*
 * generateTrackingId()
 * Creates a unique tracking ID: SP-YYYYMM-XXXXX
 * e.g. SP-202406-00001
 */
async function generateTrackingId() {
  const now   = new Date()
  const year  = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const prefix = `SP-${year}${month}-`

  // Count existing parcels this month to generate a sequence number
  const count = await Parcel.countDocuments({
    trackingId: { $regex: `^${prefix}` },
  })

  const seq = String(count + 1).padStart(5, '0')
  return `${prefix}${seq}`
}

/*
 * calculateCharge(weightKg, serviceType)
 * Formula from exam paper:
 *   base   = 50 + (20 × weightKg)
 *   charge = serviceType === 'express' ? Math.round(base × 1.5) : Math.round(base)
 */
function calculateCharge(weightKg, serviceType) {
  const base = 50 + 20 * weightKg
  return serviceType === 'express' ? Math.round(base * 1.5) : Math.round(base)
}

// ── POST /api/v1/parcels ──────────────────────────────────────────────────────
export async function bookParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body

    // 1. Verify the origin hub exists
    const hub = await Hub.findById(originHubId)
    if (!hub) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub not found.',
      })
    }

    // 2. Verify it is operational
    if (!hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: `Hub "${hub.name}" is not operational. Please choose a different hub.`,
      })
    }

    // 3. Calculate charge on backend — ignore any client-supplied charge
    const charge = calculateCharge(Number(weightKg), serviceType || 'standard')

    // 4. Generate unique tracking ID
    const trackingId = await generateTrackingId()

    // 5. Save parcel
    const parcel = await Parcel.create({
      trackingId,
      customerId:      req.user.id,
      originHubId,
      destinationCity: destinationCity.trim(),
      weightKg:        Number(weightKg),
      serviceType:     serviceType || 'standard',
      charge,
      status:          'booked',
    })

    // 6. Emit parcel-booked event (Task 5 listener simulates SMS)
    //    Non-blocking — POST returns 201 without waiting for notification.
    try {
      const customer = await Customer.findById(req.user.id)
      parcelEvents.emit('parcel-booked', {
        trackingId:      parcel.trackingId,
        destinationCity: parcel.destinationCity,
        email:           customer ? customer.email : 'unknown',
      })
    } catch (emitErr) {
      // Event errors must not crash the server
      console.error('[EVENT] Failed to emit parcel-booked:', emitErr.message)
    }

    // 7. Return 201 immediately — do not await notification
    return res.status(201).json({
      success: true,
      parcel,
    })
  } catch (err) {
    next(err)
  }
}

// ── GET /api/v1/parcels/my ────────────────────────────────────────────────────
export async function getMyParcels(req, res, next) {
  try {
    // Filter by logged-in customer, sort newest first, populate hub info
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city')   // only return name and city from Hub

    return res.status(200).json({
      success: true,
      count: parcels.length,
      parcels,
    })
  } catch (err) {
    next(err)
  }
}

// ── PATCH /api/v1/parcels/:id/cancel ─────────────────────────────────────────
export async function cancelParcel(req, res, next) {
  try {
    const parcel = await Parcel.findById(req.params.id)

    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found.' })
    }

    // Only the owner can cancel
    if (parcel.customerId.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorised to cancel this parcel.',
      })
    }

    // Only "booked" parcels can be cancelled
    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel a parcel with status "${parcel.status}". Only "booked" parcels can be cancelled.`,
      })
    }

    parcel.status = 'cancelled'
    await parcel.save()

    return res.status(200).json({ success: true, parcel })
  } catch (err) {
    next(err)
  }
}

// ── PATCH /api/v1/parcels/:id/status ─────────────────────────────────────────
export async function updateParcelStatus(req, res, next) {
  try {
    const { status } = req.body

    const parcel = await Parcel.findById(req.params.id)
    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found.' })
    }

    // Find the current position in the flow
    const currentIndex = STATUS_FLOW.indexOf(parcel.status)
    const nextIndex    = STATUS_FLOW.indexOf(status)

    // Validate: next status must be exactly one step forward
    if (nextIndex === -1 || nextIndex !== currentIndex + 1) {
      return res.status(400).json({
        success: false,
        message: `Invalid transition: "${parcel.status}" → "${status}". Allowed next status: "${STATUS_FLOW[currentIndex + 1] || 'none (already delivered)'}"`,
      })
    }

    parcel.status = status
    await parcel.save()

    return res.status(200).json({ success: true, parcel })
  } catch (err) {
    next(err)
  }
}
