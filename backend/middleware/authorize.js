/*
 * middleware/authorize.js
 * -----------------------
 * Role-based access control middleware.
 * Must be used AFTER authGuard (which sets req.user.role).
 *
 * Usage:
 *   router.patch('/hubs/:id', authGuard, authorize('agent', 'admin'), updateHub)
 *
 * Returns 403 if the user's role is not in the allowed list.
 */

export function authorize(...roles) {
  // Returns a middleware function
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(' or ')}.`,
      })
    }
    next()
  }
}
