/*
 * BookParcelPage.jsx
 * ------------------
 * Controlled form for booking a new parcel.
 *
 * Four controlled input fields (useState):
 *   originHubId    – hub selected from dropdown (fetched from /api/v1/hubs in Task 2)
 *   destinationCity
 *   weightKg
 *   serviceType    – "standard" | "express"
 *
 * Charge calculation (DERIVED – not stored in state, per exam requirement):
 *   base    = 50 + (20 × weightKg)
 *   charge  = serviceType === 'express' ? Math.round(base × 1.5) : Math.round(base)
 *
 * Actual POST API call wired in Task 2.
 */

import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

function BookParcelPage() {
  const { token } = useAuth()

  // ── Controlled form state ──────────────────────────────────────────────
  const [originHubId,     setOriginHubId]     = useState('')
  const [destinationCity, setDestinationCity] = useState('')
  const [weightKg,        setWeightKg]        = useState('')
  const [serviceType,     setServiceType]     = useState('standard')

  // ── UI state ───────────────────────────────────────────────────────────
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')
  const [success,  setSuccess]  = useState('')     // shows returned trackingId

  // ── Hubs list (populated in Task 2 from GET /api/v1/hubs) ─────────────
  // Hardcoded placeholder so the UI renders in Task 1
  const [hubs] = useState([
    { _id: 'placeholder-hub-1', name: 'Delhi Hub',   city: 'Delhi'   },
    { _id: 'placeholder-hub-2', name: 'Mumbai Hub',  city: 'Mumbai'  },
    { _id: 'placeholder-hub-3', name: 'Chennai Hub', city: 'Chennai' },
  ])

  // ── DERIVED charge calculation (not stored in state) ──────────────────
  // This recalculates every render based on current weightKg & serviceType.
  const parsedWeight = parseFloat(weightKg)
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
      /*
       * Task 2 will add the real API call here.
       * We send originHubId, destinationCity, weightKg, serviceType.
       * We do NOT send charge – the backend calculates it.
       */
      const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

      const res = await fetch(`${API}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: parsedWeight,
          serviceType,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Booking failed. Please try again.')
        return
      }

      // Success – show the tracking ID returned by the backend
      setSuccess(`Parcel booked! Your tracking ID is: ${data.parcel.trackingId}`)

      // Reset form
      setOriginHubId('')
      setDestinationCity('')
      setWeightKg('')
      setServiceType('standard')
    } catch (err) {
      setError('Could not connect to the server. Is the backend running?')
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
            disabled={loading}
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
