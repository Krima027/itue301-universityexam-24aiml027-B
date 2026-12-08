/*
 * App.jsx
 * -------
 * Root component.
 * Sets up all application routes using React Router v6.
 *
 * Routes:
 *   /            → LoginPage           (public)
 *   /book        → BookParcelPage      (protected – requires token)
 *   /my-parcels  → MyParcelsPage       (protected – requires token)
 *   /agent       → AgentPanel          (protected + role "agent" only)
 *
 * Task 2: AgentPanel will be wrapped in React.lazy + Suspense.
 * Task 2: /agent will also check role === "agent", redirect others to /my-parcels.
 */

import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

import NavBar       from './components/NavBar'
import ProtectedRoute from './components/ProtectedRoute'

import LoginPage      from './pages/LoginPage'
import BookParcelPage from './pages/BookParcelPage'
import MyParcelsPage  from './pages/MyParcelsPage'
import AgentPanel     from './pages/AgentPanel'

/*
 * AgentRoute – protects /agent:
 *   - must have a token
 *   - role must be "agent"
 *   - other roles redirect to /my-parcels
 */
function AgentRoute({ children }) {
  const { token, role } = useAuth()

  if (!token) return <Navigate to="/" replace />
  if (role !== 'agent') return <Navigate to="/my-parcels" replace />
  return children
}

function App() {
  return (
    <>
      {/* NavBar is shown on all pages; it hides itself when nobody is logged in */}
      <NavBar />

      <Routes>
        {/* Public */}
        <Route path="/" element={<LoginPage />} />

        {/* Protected – any logged-in user */}
        <Route
          path="/book"
          element={
            <ProtectedRoute>
              <BookParcelPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-parcels"
          element={
            <ProtectedRoute>
              <MyParcelsPage />
            </ProtectedRoute>
          }
        />

        {/* Protected – agent role only */}
        <Route
          path="/agent"
          element={
            <AgentRoute>
              <AgentPanel />
            </AgentRoute>
          }
        />

        {/* Catch-all – redirect unknown URLs to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default App
