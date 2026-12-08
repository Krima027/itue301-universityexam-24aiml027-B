/*
 * ProtectedRoute.jsx
 * ------------------
 * Wraps routes that require authentication.
 * If the user has no token → redirect to / (LoginPage).
 * Usage in App.jsx:
 *   <Route path="/book" element={<ProtectedRoute><BookParcelPage /></ProtectedRoute>} />
 */

import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function ProtectedRoute({ children }) {
  const { token } = useAuth()

  // No token means the user is not logged in → send to login
  if (!token) {
    return <Navigate to="/" replace />
  }

  // Token exists → render the requested page
  return children
}

export default ProtectedRoute
