/*
 * listeners/notificationListener.js
 * -----------------------------------
 * Listens for 'parcel-booked' events and simulates sending an SMS.
 *
 * Full 2-second delay simulation added in Task 5.
 * Registered ONCE in server.js at startup to avoid duplicate listeners.
 *
 * Log format:
 *   [NOTIFY] [2024-06-15T10:30:00.000Z] start  SP-202406-00001 → Bangalore
 *   [NOTIFY] [2024-06-15T10:30:02.000Z] done   SP-202406-00001
 */

import parcelEvents from '../events/parcelEvents.js'

export function registerNotificationListener() {
  parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
    const startTime = new Date().toISOString()
    console.log(`[NOTIFY] [${startTime}] start  ${trackingId} → ${destinationCity} (${email})`)

    try {
      // Simulate a 2-second SMS delivery delay (Task 5 full implementation)
      await new Promise(resolve => setTimeout(resolve, 2000))

      const doneTime = new Date().toISOString()
      console.log(`[NOTIFY] [${doneTime}] done   ${trackingId}`)
    } catch (err) {
      // Listener errors must NOT crash the server
      console.error(`[NOTIFY] Error sending notification for ${trackingId}:`, err.message)
    }
  })
}
