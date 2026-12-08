/*
 * MyParcelsPage.jsx
 * -----------------
 * Displays all parcels belonging to the logged-in customer.
 *
 * API calls:
 *   GET  /api/v1/parcels/my           – fetch all parcels (on mount)
 *   PATCH /api/v1/parcels/:id/cancel  – cancel a booked parcel
 *
 * Rules from exam paper:
 *   - Use useEffect for fetch.
 *   - Maintain parcels, loading, error state.
 *   - Show spinner while loading.
 *   - Show exactly "Unable to load your parcels. Please try again." on failure.
 *   - If 401 → logout() and navigate to /.
 *   - Set loading to false in finally block.
 *   - Filter using .filter() on already-fetched array — no extra API call.
 *   - Cancel: resolve _id from trackingId in parent, update state from response.
 *   - Never hardcode parcel data.
 */

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ParcelCard from '../components/ParcelCard'
import { getMyParcels, cancelParcel } from '../services/api'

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
  const [parcels,      setParcels]      = useState([])
  const [loading,      setLoading]      = useState(true)
  const [error,        setError]        = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  // ── Fetch parcels on mount ────────────────────────────────────────────
  useEffect(() => {
    async function fetchParcels() {
      setLoading(true)
      setError('')

      try {
        const data = await getMyParcels(token)
        setParcels(data.parcels || [])
      } catch (err) {
        // 401 = token invalid/expired → log out and redirect
        if (err.status === 401) {
          logout()
          navigate('/')
          return
        }
        // Exact error message required by exam paper
        setError('Unable to load your parcels. Please try again.')
      } finally {
        // Always runs — even on error or 401
        setLoading(false)
      }
    }

    fetchParcels()
  }, [token, logout, navigate])

  // ── Cancel handler ────────────────────────────────────────────────────
  // ParcelCard calls onCancel(trackingId).
  // We resolve the database _id here in the parent, then call the API.
  async function handleCancel(trackingId) {
    // Find matching parcel by trackingId to get its database _id
    const parcel = parcels.find(p => p.trackingId === trackingId)
    if (!parcel) return

    try {
      const data = await cancelParcel(parcel._id, token)

      // Update only the cancelled parcel in state — do NOT refetch entire list
      setParcels(prev =>
        prev.map(p => (p._id === data.parcel._id ? data.parcel : p))
      )
    } catch (err) {
      alert(err.message || 'Could not cancel the parcel. Please try again.')
    }
  }

  // ── Client-side filtering (no extra API call) ─────────────────────────
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter(p => p.status === statusFilter)

  // ── Loading state ─────────────────────────────────────────────────────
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

  // ── Render ────────────────────────────────────────────────────────────
  return (
    <div className="page-container">
      <h1 className="page-title">My Parcels</h1>

      {/* Exact error message from exam paper */}
      {error && (
        <div className="alert alert-error">{error}</div>
      )}

      {/* Filter bar – only show when no error */}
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

      {/* Empty state */}
      {!error && filteredParcels.length === 0 && (
        <div className="empty-state">
          <p>
            No parcels found
            {statusFilter !== 'All' ? ` with status "${statusFilter}"` : ''}.
          </p>
          <p style={{ fontSize: '0.85rem' }}>
            {statusFilter !== 'All'
              ? 'Try changing the filter.'
              : 'Book your first parcel to get started!'}
          </p>
        </div>
      )}

      {/* Parcel cards */}
      {!error && filteredParcels.map(parcel => (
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
      ))}
    </div>
  )
}

export default MyParcelsPage
