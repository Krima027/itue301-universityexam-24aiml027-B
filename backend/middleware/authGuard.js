/*
 * middleware/authGuard.js
 * -----------------------
 * Verifies the JWT from the Authorization header.
 *
 * Expected header format:
 *   Authorization: Bearer <token>
 *
 * On success: attaches req.user = { id, role } and calls next().
 * On failure: returns 401 JSON — missing token, invalid, or expired.
 */

import jwt from 'jsonwebtoken'

export function authGuard(req, res, next) {
  // 1. Extract the header
  const authHeader = req.headers.authorization

  // 2. Check it starts with "Bearer "
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No token provided.',
    })
  }

  // 3. Pull out the token string
  const token = authHeader.split(' ')[1]

  try {
    // 4. Verify signature and expiry using JWT_SECRET from .env
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // 5. Attach decoded payload to the request object
    req.user = { id: decoded.id, role: decoded.role }

    next()
  } catch (err) {
    // Handles both invalid signature and TokenExpiredError
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token. Please log in again.',
    })
  }
}
