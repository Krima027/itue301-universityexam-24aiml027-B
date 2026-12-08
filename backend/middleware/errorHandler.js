/*
 * middleware/errorHandler.js
 * --------------------------
 * Two handlers — both registered at the BOTTOM of server.js:
 *
 *   1. notFoundHandler   – catches routes that don't exist → 404
 *   2. globalErrorHandler – catches all thrown errors      → structured JSON
 *
 * Neither exposes a stack trace (security requirement).
 * Both return: { success: false, message: "..." }
 */

// ── 1. 404 Not Found ──────────────────────────────────────────────────────────
export function notFoundHandler(req, res, next) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
}

// ── 2. Global Error Handler ───────────────────────────────────────────────────
// Express recognises this as an error handler because it has 4 parameters (err first).
export function globalErrorHandler(err, req, res, next) {
  // Log the full error server-side for debugging (never sent to client)
  console.error(`[ERROR] ${err.message}`)

  // ── Mongoose: Validation error ──────────────────────────────────────────
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message).join(', ')
    return res.status(400).json({ success: false, message: messages })
  }

  // ── Mongoose: Duplicate key (email, trackingId) ─────────────────────────
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field'
    return res.status(409).json({
      success: false,
      message: `Duplicate value: a record with that ${field} already exists.`,
    })
  }

  // ── Mongoose: CastError (invalid ObjectId) ──────────────────────────────
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ID format: ${err.value}`,
    })
  }

  // ── JWT errors ──────────────────────────────────────────────────────────
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token.',
    })
  }

  // ── Default: 500 Internal Server Error ──────────────────────────────────
  const statusCode = err.statusCode || err.status || 500
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal server error.',
    // Stack trace intentionally omitted
  })
}
