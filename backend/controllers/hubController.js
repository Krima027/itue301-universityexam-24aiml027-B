/*
 * controllers/hubController.js
 * -----------------------------
 * Handles:
 *   GET   /api/v1/hubs       – list all hubs  (cached, TTL 60 s)
 *   PATCH /api/v1/hubs/:id   – update a hub   (invalidates cache)
 *
 * Caching behaviour (Task 5):
 *   Cache key : 'hubs:all'
 *   TTL       : 60 seconds
 *
 *   GET  → cache HIT  : return cached data,  set header  X-Cache: HIT
 *   GET  → cache MISS : query MongoDB,       set header  X-Cache: MISS,  store result
 *   PATCH→ success    : delete 'hubs:all' from cache so next GET is a MISS
 */

import Hub   from '../models/Hub.js'
import cache from '../config/cache.js'

const CACHE_KEY = 'hubs:all'

// ── GET /api/v1/hubs ──────────────────────────────────────────────────────────
export async function getHubs(req, res, next) {
  try {
    // 1. Try the cache first
    const cached = cache.get(CACHE_KEY)

    if (cached) {
      // Cache HIT — return stored data without touching MongoDB
      res.setHeader('X-Cache', 'HIT')
      return res.status(200).json({
        success: true,
        count:   cached.length,
        hubs:    cached,
      })
    }

    // 2. Cache MISS — query MongoDB
    const hubs = await Hub.find().sort({ city: 1 })

    // 3. Store result in cache for next 60 seconds
    cache.set(CACHE_KEY, hubs)

    // 4. Set X-Cache: MISS header so the client/Postman can see the difference
    res.setHeader('X-Cache', 'MISS')

    return res.status(200).json({
      success: true,
      count:   hubs.length,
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
    const { name, city, pincode, isOperational } = req.body

    const hub = await Hub.findByIdAndUpdate(
      id,
      { name, city, pincode, isOperational },
      { new: true, runValidators: true }
    )

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      })
    }

    // Invalidate cache so the next GET /hubs fetches fresh data from MongoDB
    cache.del(CACHE_KEY)
    console.log(`[CACHE] Invalidated key "${CACHE_KEY}" after hub update.`)

    return res.status(200).json({
      success: true,
      hub,
    })
  } catch (err) {
    next(err)
  }
}
