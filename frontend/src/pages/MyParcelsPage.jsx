/*
 * MyParcelsPage.jsx
 * -----------------
 * Shows all parcels belonging to the logged-in customer.
 * Full API integration, filtering and cancel logic added in Task 2.
 * Task 1 sets up: state variables, loading/error UI, filter dropdown, ParcelCard render.
 */

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ParcelCard from '../components/ParcelCard'

// All valid filter options
const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
]

function MyParcelsPage() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()

  // ── State ────────────────────────────────────────────────────────────
  const [parcels,       setParcels]       = useState([])
  const [loading,       setLoading]       = useState(true)
  const [error,         setError]         = useState('')
  const [statusFilter,  setStatusFilter]  = useState('All')

  // ── Fetch parcels on mount ────────────────────────────────────────────
  useEffect(() => {
    async function fetchParcels() {
      setLoading(true)
      setError('')

      try {
        const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

        const res = await fetch(`${API}/api/v1/parcels/my`, {
          headers: { Authorization: `Bearer ${token}` },
        })

        // 401 = token expired or invalid → log the user out
        if (res.status === 401) {
          logout()
          navigate('/')
          return
        }

        const data = await res.json()

        if (!res.ok) {
          setError('Unable to load your parcels. Please try again.')
          return
        }

        setParcels(data.parcels || [])
      } catch (err) {
        setError('Unable to load your parcels. Please try again.')
      } finally {
        // Always set loading to false, even on error
        setLoading(false)
      }
    }

    fetchParcels()
  }, [token, logout, navigate])

  // ── Cancel a parcel ───────────────────────────────────────────────────
  // ParcelCard calls onCancel(trackingId).
  // We find the matching parcel's _id and call PATCH /api/v1/parcels/:id/cancel.
  async function handleCancel(trackingId) {
    // Find the parcel whose trackingId matches
    const parcel = parcels.find(p => p.trackingId === trackingId)
    if (!parcel) return

    try {
      const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

      const res = await fetch(`${API}/api/v1/parcels/${parcel._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      })

      const data = await res.json()

      if (!res.ok) {
        alert(data.message || 'Could not cancel the parcel.')
        return
      }

      // Update state using the returned parcel – do NOT refetch the entire list
      setParcels(prev =>
        prev.map(p => (p._id === data.parcel._id ? data.parcel : p))
      )
    } catch (err) {
      alert('Could not cancel the parcel. Please try again.')
    }
  }

  // ── Filtering (client-side, no extra API call) ────────────────────────
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter(p => p.status === statusFilter)

  // ── Render ────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="page-container">
        <h1 className="page-title">My Parcels</h1>
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container">
      <h1 className="page-title">My Parcels</h1>

      {/* Error message */}
      {error && <div className="alert alert-error">{error}</div>}

      {/* Filter bar */}
      {!error && (
        <div className="filter-bar">
          <label htmlFor="statusFilter">Filter by Status:</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map(opt => (
              <option key={opt} value={opt}>
                {opt === 'All' ? 'All Parcels' : opt}
              </option>
            ))}
          </select>
          <span style={{ fontSize: '0.85rem', color: 'var(--grey-mid)' }}>
            {filteredParcels.length} parcel{filteredParcels.length !== 1 ? 's' : ''}
          </span>
        </div>
      )}

      {/* Parcel list */}
      {!error && filteredParcels.length === 0 ? (
        <div className="empty-state">
          <p>No parcels found{statusFilter !== 'All' ? ` with status "${statusFilter}"` : ''}.</p>
          <p style={{ fontSize: '0.85rem' }}>
            {statusFilter !== 'All'
              ? 'Try changing the filter.'
              : 'Book your first parcel to get started!'}
          </p>
        </div>
      ) : (
        filteredParcels.map(parcel => (
          <ParcelCard
            key={parcel._id}
            trackingId={parcel.trackingId}
            destinationCity={parcel.destinationCity}
            weightKg={parcel.weightKg}
            serviceType={parcel.serviceType}
            status={parcel.status}
            charge={parcel.charge}
            onCancel={handleCancel}
          />
        ))
      )}
    </div>
  )
}

export default MyParcelsPage
