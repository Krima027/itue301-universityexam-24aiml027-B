/*
 * events/parcelEvents.js
 * -----------------------
 * Extends Node.js EventEmitter to create a custom event bus.
 * ONE shared instance is exported — this is the singleton pattern.
 *
 * Events emitted:
 *   'parcel-booked' – fired after a parcel is saved to MongoDB
 *     payload: { trackingId, destinationCity, email }
 *
 * Full listener wired in Task 5 (listeners/notificationListener.js).
 */

import { EventEmitter } from 'events'

class ParcelEventEmitter extends EventEmitter {}

// Single shared instance used throughout the app
const parcelEvents = new ParcelEventEmitter()

export default parcelEvents
