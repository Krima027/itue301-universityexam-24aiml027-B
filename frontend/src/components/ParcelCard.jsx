/*
 * ParcelCard.jsx
 * --------------
 * Displays one parcel's details as a card.
 *
 * Props:
 *   trackingId      – unique parcel tracking code (e.g. SP-20240001)
 *   destinationCity – where the parcel is going
 *   weightKg        – weight in kg
 *   serviceType     – "standard" | "express"
 *   status          – "booked" | "in-transit" | "out-for-delivery" | "delivered" | "cancelled"
 *   charge          – final price in rupees
 *   onCancel        – callback: onCancel(trackingId) — called when Cancel button is clicked
 *
 * Rules (from the question paper):
 *   1. Display all 6 data values.
 *   2. Use a colour-map object for status badges.
 *   3. Show "EXPRESS" tag only for express parcels.
 *   4. Show Cancel button only when status === "booked".
 *   5. Call onCancel(trackingId) on click — do NOT call API here.
 */

// Colour-map object: status → CSS class name defined in index.css
const STATUS_CLASS_MAP = {
  'booked':           'badge-booked',
  'in-transit':       'badge-in-transit',
  'out-for-delivery': 'badge-out-for-delivery',
  'delivered':        'badge-delivered',
  'cancelled':        'badge-cancelled',
}

function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  // Derive the correct badge class from the colour-map
  const badgeClass = STATUS_CLASS_MAP[status] || 'badge-cancelled'

  return (
    <div className="parcel-card">
      {/* ── Header: tracking ID + EXPRESS tag + status badge ── */}
      <div className="parcel-card-header">
        <span className="parcel-tracking-id">#{trackingId}</span>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {/* Rule 3: Show EXPRESS tag only for express service */}
          {serviceType === 'express' && (
            <span className="parcel-express-tag">EXPRESS</span>
          )}

          {/* Rule 2: Status badge using colour-map class */}
          <span className={`badge ${badgeClass}`}>{status}</span>
        </div>
      </div>

      {/* ── Body: all 6 data fields ── */}
      <div className="parcel-card-body">
        {/* Field 1: Destination city */}
        <span>
          <strong>Destination:</strong> {destinationCity}
        </span>

        {/* Field 2: Weight */}
        <span>
          <strong>Weight:</strong> {weightKg} kg
        </span>

        {/* Field 3: Service type */}
        <span>
          <strong>Service:</strong> {serviceType}
        </span>

        {/* Field 4: Charge */}
        <span>
          <strong>Charge:</strong> ₹{charge}
        </span>
      </div>

      {/* ── Footer: Cancel button ── */}
      <div className="parcel-card-footer">
        {/* Rule 4 & 5: Cancel button only when status is booked */}
        {status === 'booked' && (
          <button
            className="btn-danger"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  )
}

export default ParcelCard
