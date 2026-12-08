/*
 * App.jsx
 * -------
 * Root component — sets up all application routes.
 *
 * Routes:
 *   /            → LoginPage           (public)
 *   /book        → BookParcelPage      (protected – requires token)
 *   /my-parcels  → MyParcelsPage       (protected – requires token)
 *   /agent       → AgentPanel          (protected + role "agent" only)
 *
 * Task 2 – Lazy loading:
 *   AgentPanel is loaded with React.lazy so Vite splits it into a
 *   SEPARATE JavaScript chunk. The chunk is only downloaded when a
 *   user actually navigates to /agent.
 *
 *   Fallback: "Loading agent tools…" shown while the chunk downloads.
 */

import { Suspense, lazy } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

import NavBar         from './components/NavBar'
import ProtectedRoute from './components/ProtectedRoute'

import LoginPage      from './pages/LoginPage'
import BookParcelPage from './pages/BookParcelPage'
import MyParcelsPage  from './pages/MyParcelsPage'

// ── Lazy load AgentPanel (creates a separate JS chunk in production build) ──
const AgentPanel = lazy(() => import('./pages/AgentPanel'))

// ── Loading fallback shown while the AgentPanel chunk is downloading ────────
function AgentFallback() {
  return (
    <div className="page-container">
      <div className="loading-container">
        <div className="spinner"></div>
        <p style={{ marginLeft: '1rem', color: 'var(--grey-dark)' }}>
          Loading agent tools…
        </p>
      </div>
    </div>
  )
}

/*
 * AgentRoute – protects /agent:
 *   1. No token       → redirect to /
 *   2. role !== agent → redirect to /my-parcels
 *   3. role === agent → render children (AgentPanel)
 */
function AgentRoute({ children }) {
  const { token, role } = useAuth()

  if (!token)           return <Navigate to="/"           replace />
  if (role !== 'agent') return <Navigate to="/my-parcels" replace />
  return children
}

function App() {
  return (
    <>
      {/* NavBar hides itself when no user is logged in */}
      <NavBar />

      <Routes>
        {/* ── Public ─────────────────────────────────────────────── */}
        <Route path="/" element={<LoginPage />} />

        {/* ── Protected – any logged-in user ─────────────────────── */}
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

        {/* ── Protected – agent role only, lazy-loaded ───────────── */}
        <Route
          path="/agent"
          element={
            <AgentRoute>
              {/*
               * Suspense shows "Loading agent tools…" while the
               * AgentPanel JS chunk is being downloaded.
               * This chunk only downloads when /agent is first visited.
               */}
              <Suspense fallback={<AgentFallback />}>
                <AgentPanel />
              </Suspense>
            </AgentRoute>
          }
        />

        {/* ── Catch-all ──────────────────────────────────────────── */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default App
