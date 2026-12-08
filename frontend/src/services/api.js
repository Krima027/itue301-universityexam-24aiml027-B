/*
 * api.js
 * ------
 * Central API configuration.
 * All fetch calls use this base URL so it only needs to change in one place.
 *
 * VITE_API_URL is set in frontend/.env (copy from .env.example).
 * Task 2 adds helper functions here for each endpoint.
 */

// Base URL from Vite environment variable
export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

/*
 * authHeader(token)
 * Returns the Authorization header object for protected endpoints.
 */
export function authHeader(token) {
  return { Authorization: `Bearer ${token}` }
}

/*
 * handleResponse(res)
 * Parses JSON and throws a structured error if the request failed.
 * Used by all API helper functions in Task 2.
 */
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
