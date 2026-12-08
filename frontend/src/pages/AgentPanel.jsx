/*
 * AgentPanel.jsx
 * --------------
 * Dashboard for delivery agents.
 * This page is lazy-loaded (React.lazy + Suspense) in Task 2.
 * Only role "agent" can access this route.
 *
 * Task 1: Basic layout and status update form.
 * Task 2: Actual API calls for status update wired in.
 */

import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

// Valid status transitions (enforced by backend too)
const STATUS_OPTIONS = ['in-transit', 'out-for-delivery', 'delivered']

function AgentPanel() {
  const { token } = useAuth()

  const [parcelId, setParcelId] = useState('')
  const [newStatus, setNewStatus] = useState('in-transit')
  const [loading,   setLoading]   = useState(false)
  const [error,     setError]     = useState('')
  const [success,   setSuccess]   = useState('')

  async function handleStatusUpdate(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!parcelId.trim()) {
      setError('Please enter a Parcel ID.')
      return
    }

    setLoading(true)

    try {
      const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

      const res = await fetch(`${API}/api/v1/parcels/${parcelId.trim()}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Status update failed.')
        return
      }

      setSuccess(`Status updated to "${data.parcel.status}" for parcel ${data.parcel.trackingId}.`)
      setParcelId('')
    } catch (err) {
      setError('Could not connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-container">
      <h1 className="page-title">Agent Panel</h1>
      <p style={{ color: 'var(--grey-dark)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
        Update parcel delivery status.
      </p>

      {error   && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card">
        <h2 style={{ color: 'var(--navy)', marginBottom: '1rem', fontSize: '1.1rem' }}>
          Update Parcel Status
        </h2>

        <form onSubmit={handleStatusUpdate}>
          <div className="form-group">
            <label htmlFor="parcelId">Parcel Database ID</label>
            <input
              id="parcelId"
              type="text"
              placeholder="e.g. 6675a1b2c3d4e5f678901234"
              value={parcelId}
              onChange={e => setParcelId(e.target.value)}
            />
            <small style={{ color: 'var(--grey-mid)', marginTop: '0.3rem', fontSize: '0.8rem' }}>
              Enter the MongoDB _id of the parcel (not the tracking ID).
            </small>
          </div>

          <div className="form-group">
            <label htmlFor="newStatus">New Status</label>
            <select
              id="newStatus"
              value={newStatus}
              onChange={e => setNewStatus(e.target.value)}
            >
              {STATUS_OPTIONS.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="btn-teal"
            disabled={loading}
          >
            {loading ? 'Updating…' : 'Update Status'}
          </button>
        </form>
      </div>

      {/* Information box */}
      <div className="card" style={{ marginTop: '1rem', background: '#f0f9f8', border: '1px solid #b2dfdb' }}>
        <h3 style={{ color: 'var(--teal)', marginBottom: '0.5rem', fontSize: '1rem' }}>
          Allowed Transitions
        </h3>
        <p style={{ fontSize: '0.88rem', color: 'var(--grey-dark)' }}>
          booked → in-transit → out-for-delivery → delivered
        </p>
        <p style={{ fontSize: '0.82rem', color: 'var(--grey-mid)', marginTop: '0.3rem' }}>
          Backward or skipped transitions are rejected by the server.
        </p>
      </div>
    </div>
  )
}

export default AgentPanel
