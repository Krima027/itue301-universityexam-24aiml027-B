/*
 * api.js
 * ------
 * Central API configuration and reusable fetch helper functions.
 * Every page imports from here — the base URL only needs changing in one place.
 *
 * VITE_API_URL is set in frontend/.env
 * Example: VITE_API_URL=http://localhost:5000
 */

// ── Base URL from Vite environment variable ────────────────────────────────
export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

// ── Helper: build Authorization header ────────────────────────────────────
export function authHeader(token) {
  return { Authorization: `Bearer ${token}` }
}

// ── Helper: parse response, throw on error ────────────────────────────────
export async function handleResponse(res) {
  const data = await res.json()
  if (!res.ok) {
    const err = new Error(data.message || 'Request failed')
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}

// ═══════════════════════════════════════════════════════════════════════════
//  AUTH
// ═══════════════════════════════════════════════════════════════════════════

/*
 * registerCustomer({ name, email, password, phone })
 * POST /api/v1/auth/register
 */
export async function registerCustomer(body) {
  const res = await fetch(`${API_BASE}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return handleResponse(res)
}

/*
 * loginCustomer({ email, password })
 * POST /api/v1/auth/login
 * Returns: { customer, token }
 */
export async function loginCustomer(body) {
  const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return handleResponse(res)
}

// ═══════════════════════════════════════════════════════════════════════════
//  HUBS
// ═══════════════════════════════════════════════════════════════════════════

/*
 * fetchHubs()
 * GET /api/v1/hubs
 * Returns: { hubs: [...] }
 * Response is cached (X-Cache: HIT/MISS) by backend in Task 5.
 */
export async function fetchHubs() {
  const res = await fetch(`${API_BASE}/api/v1/hubs`)
  return handleResponse(res)
}

/*
 * updateHub(id, body, token)
 * PATCH /api/v1/hubs/:id
 * Agent/admin only.
 */
export async function updateHub(id, body, token) {
  const res = await fetch(`${API_BASE}/api/v1/hubs/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...authHeader(token),
    },
    body: JSON.stringify(body),
  })
  return handleResponse(res)
}

// ═══════════════════════════════════════════════════════════════════════════
//  PARCELS
// ═══════════════════════════════════════════════════════════════════════════

/*
 * bookParcel({ originHubId, destinationCity, weightKg, serviceType }, token)
 * POST /api/v1/parcels
 * Returns: { parcel: { trackingId, charge, ... } }
 * NOTE: Never send charge from client – backend calculates it.
 */
export async function bookParcel(body, token) {
  const res = await fetch(`${API_BASE}/api/v1/parcels`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeader(token),
    },
    body: JSON.stringify(body),
  })
  return handleResponse(res)
}

/*
 * getMyParcels(token)
 * GET /api/v1/parcels/my
 * Returns: { parcels: [...] }
 */
export async function getMyParcels(token) {
  const res = await fetch(`${API_BASE}/api/v1/parcels/my`, {
    headers: authHeader(token),
  })
  return handleResponse(res)
}

/*
 * cancelParcel(parcelId, token)
 * PATCH /api/v1/parcels/:id/cancel
 * Returns: { parcel: { ...updated } }
 * Only the owner can cancel; only status "booked" can be cancelled.
 */
export async function cancelParcel(parcelId, token) {
  const res = await fetch(`${API_BASE}/api/v1/parcels/${parcelId}/cancel`, {
    method: 'PATCH',
    headers: authHeader(token),
  })
  return handleResponse(res)
}

/*
 * updateParcelStatus(parcelId, status, token)
 * PATCH /api/v1/parcels/:id/status
 * Agent only. Validates transition: booked→in-transit→out-for-delivery→delivered
 */
export async function updateParcelStatus(parcelId, status, token) {
  const res = await fetch(`${API_BASE}/api/v1/parcels/${parcelId}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...authHeader(token),
    },
    body: JSON.stringify({ status }),
  })
  return handleResponse(res)
}
