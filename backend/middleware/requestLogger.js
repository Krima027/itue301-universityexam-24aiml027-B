/*
 * middleware/requestLogger.js
 * ---------------------------
 * Global middleware that logs every HTTP request.
 *
 * Uses res.on('finish') so the status code and response time are
 * only logged AFTER the response has been sent — not before.
 *
 * Log format:
 *   [2024-06-15T10:30:00.000Z] POST /api/v1/parcels 201 45ms
 */

export function requestLogger(req, res, next) {
  const startTime = Date.now()   // record when request arrived

  // 'finish' fires after the response headers + body are sent
  res.on('finish', () => {
    const duration = Date.now() - startTime
    const timestamp = new Date().toISOString()
    console.log(`[${timestamp}] ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`)
  })

  next()   // pass control to the next middleware
}
