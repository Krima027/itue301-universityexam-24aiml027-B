/*
 * listeners/notificationListener.js
 * -----------------------------------
 * Listens for the 'parcel-booked' event emitted after a successful booking.
 * Simulates sending an SMS notification with a 2-second artificial delay.
 *
 * Key exam requirements:
 *   - Registered ONCE in server.js (no duplicate listeners).
 *   - Listener errors must NOT crash the server.
 *   - POST /api/v1/parcels returns 201 BEFORE [NOTIFY] done appears.
 *   - Log timestamps prove the async non-blocking behaviour.
 *
 * Console evidence expected:
 *   [2024-12-08T...] POST /api/v1/parcels 201 Xms    ← requestLogger fires first
 *   [NOTIFY] [2024-12-08T...] start  SP-202412-00001 → Bangalore (user@mail.com)
 *   [NOTIFY] [2024-12-08T...] done   SP-202412-00001 ← appears ~2 seconds later
 */

import parcelEvents from '../events/parcelEvents.js'

export function registerNotificationListener() {
  /*
   * Using an async arrow function so we can await the setTimeout promise.
   * Any thrown error inside is caught by the try/catch — it will NOT
   * propagate to the EventEmitter and crash the server.
   */
  parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
    try {
      // ── [NOTIFY] start ────────────────────────────────────────────────
      const startTs = new Date().toISOString()
      console.log(`[NOTIFY] [${startTs}] start  ${trackingId} → ${destinationCity} (${email})`)

      // Simulate 2-second SMS delivery delay (non-blocking — POST already returned 201)
      await new Promise(resolve => setTimeout(resolve, 2000))

      // ── [NOTIFY] done ─────────────────────────────────────────────────
      const doneTs = new Date().toISOString()
      console.log(`[NOTIFY] [${doneTs}] done   ${trackingId}`)

    } catch (err) {
      /*
       * Errors inside a listener must be caught here.
       * If uncaught, EventEmitter re-throws them and can crash Node.js.
       */
      const errTs = new Date().toISOString()
      console.error(`[NOTIFY] [${errTs}] ERROR for ${trackingId}: ${err.message}`)
    }
  })

  console.log('[NOTIFY] Notification listener registered.')
}
