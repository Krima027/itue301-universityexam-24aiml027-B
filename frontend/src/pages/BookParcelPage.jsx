/*
 * BookParcelPage.jsx
 * ------------------
 * Controlled form for booking a new parcel.
 *
 * Four controlled input fields (useState):
 *   originHubId    – hub selected from dropdown (fetched live from GET /api/v1/hubs)
 *   destinationCity
 *   weightKg
 *   serviceType    – "standard" | "express"
 *
 * Charge calculation (DERIVED – not stored in state):
 *   base    = 50 + (20 × weightKg)
 *   charge  = serviceType === 'express' ? Math.round(base × 1.5) : Math.round(base)
 *
 * API calls via services/api.js using VITE_API_URL.
 */

import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { fetchHubs, bookParcel } from '../services/api'

function BookParcelPage() {
  const { token } = useAuth()

  // ── Controlled form state ──────────────────────────────────────────────
  const [originHubId,     setOriginHubId]     = useState('')
  const [destinationCity, setDestinationCity] = useState('')
  const [weightKg,        setWeightKg]        = useState('')
  const [serviceType,     setServiceType]     = useState('standard')

  // ── UI state ───────────────────────────────────────────────────────────
  const [loading,     setLoading]     = useState(false)
  const [error,       setError]       = useState('')
  const [success,     setSuccess]     = useState('')

  // ── Hubs state (fetched from GET /api/v1/hubs) ─────────────────────────
  const [hubs,        setHubs]        = useState([])
  const [hubsLoading, setHubsLoading] = useState(true)
  const [hubsError,   setHubsError]   = useState('')

  // ── Fetch hubs on mount ────────────────────────────────────────────────
  useEffect(() => {
    async function loadHubs() {
      setHubsLoading(true)
      setHubsError('')
      try {
        const data = await fetchHubs()
        // Only show operational hubs in the booking form
        const operational = (data.hubs || []).filter(h => h.isOperational)
        setHubs(operational)
      } catch (err) {
        setHubsError('Could not load hubs. Is the backend running?')
      } finally {
        setHubsLoading(false)
      }
    }
    loadHubs()
  }, [])

  // ── DERIVED charge calculation (not stored in state) ──────────────────
  const parsedWeight   = parseFloat(weightKg)
  const hasValidWeight = !isNaN(parsedWeight) && parsedWeight > 0

  let estimatedCharge = null
  if (hasValidWeight) {
    const base = 50 + 20 * parsedWeight
    estimatedCharge =
      serviceType === 'express'
        ? Math.round(base * 1.5)
        : Math.round(base)
  }

  // ── Form submit ────────────────────────────────────────────────────────
  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    // Client-side validation
    if (!originHubId) {
      setError('Please select an origin hub.')
      return
    }
    if (!destinationCity.trim()) {
      setError('Destination city is required.')
      return
    }
    if (!hasValidWeight) {
      setError('Please enter a valid weight (e.g. 2.5).')
      return
    }

    setLoading(true)

    try {
      // POST /api/v1/parcels via api.js helper
      // We do NOT send charge – backend calculates it
      const data = await bookParcel(
        {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: parsedWeight,
          serviceType,
        },
        token
      )

      // Backend returns the trackingId
      setSuccess(`Parcel booked! Your tracking ID is: ${data.parcel.trackingId}`)

      // Reset form
      setOriginHubId('')
      setDestinationCity('')
      setWeightKg('')
      setServiceType('standard')
    } catch (err) {
      setError(err.message || 'Booking failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-container">
      <h1 className="page-title">Book a Parcel</h1>

      {/* Error / Success alerts */}
      {error   && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card">
        <form onSubmit={handleSubmit}>

          {/* Origin Hub */}
          <div className="form-group">
            <label htmlFor="originHub">Origin Hub</label>
            {hubsLoading ? (
              <select disabled>
                <option>Loading hubs…</option>
              </select>
            ) : hubsError ? (
              <p className="alert alert-error" style={{ margin: 0 }}>{hubsError}</p>
            ) : (
              <select
                id="originHub"
                value={originHubId}
                onChange={e => setOriginHubId(e.target.value)}
              >
                <option value="">-- Select origin hub --</option>
                {hubs.map(hub => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} ({hub.city})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Destination City */}
          <div className="form-group">
            <label htmlFor="destinationCity">Destination City</label>
            <input
              id="destinationCity"
              type="text"
              placeholder="e.g. Bangalore"
              value={destinationCity}
              onChange={e => setDestinationCity(e.target.value)}
            />
          </div>

          {/* Weight */}
          <div className="form-group">
            <label htmlFor="weightKg">Weight (kg)</label>
            <input
              id="weightKg"
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              placeholder="e.g. 2.5"
              value={weightKg}
              onChange={e => setWeightKg(e.target.value)}
            />
          </div>

          {/* Service Type */}
          <div className="form-group">
            <label htmlFor="serviceType">Service Type</label>
            <select
              id="serviceType"
              value={serviceType}
              onChange={e => setServiceType(e.target.value)}
            >
              <option value="standard">Standard</option>
              <option value="express">Express</option>
            </select>
          </div>

          {/* Estimated Charge (derived, not state) */}
          {estimatedCharge !== null && (
            <div className="charge-estimate">
              Estimated Charge:{' '}
              <strong>₹{estimatedCharge}</strong>
              <span style={{ fontSize: '0.8rem', color: 'var(--grey-mid)', marginLeft: '0.5rem' }}>
                (final charge calculated by server)
              </span>
            </div>
          )}

          <button
            type="submit"
            className="btn-primary"
            disabled={loading || hubsLoading}
            style={{ marginTop: '0.5rem' }}
          >
            {loading ? 'Booking…' : 'Book Parcel'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default BookParcelPage
