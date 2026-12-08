/*
 * events/parcelEvents.js
 * -----------------------
 * Custom EventEmitter for parcel lifecycle events.
 * Exports ONE shared singleton instance used across the whole app.
 *
 * Events:
 *   'parcel-booked'  → emitted in parcelController.bookParcel after DB save
 *     payload: { trackingId, destinationCity, email }
 *
 * Singleton pattern: every file that imports this gets the SAME instance,
 * so emitters and listeners are always connected to the same bus.
 *
 * The 'error' event handler below prevents uncaught EventEmitter errors
 * from crashing the Node.js process.
 */

import { EventEmitter } from 'events'

class ParcelEventEmitter extends EventEmitter {}

const parcelEvents = new ParcelEventEmitter()

// Safety net: if any listener throws and no 'error' handler exists,
// Node.js will crash. This prevents that.
parcelEvents.on('error', (err) => {
  console.error('[PARCEL-EVENTS] Unhandled emitter error:', err.message)
})

export default parcelEvents
