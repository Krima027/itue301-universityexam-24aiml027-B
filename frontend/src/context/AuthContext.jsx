/*
 * AuthContext.jsx
 * ---------------
 * Provides global authentication state across the entire app.
 * Uses React Context API + useState.
 *
 * Shape of context value:
 *   {
 *     customer : { id, name, email }  or null
 *     token    : JWT string           or null
 *     role     : "customer" | "agent" | "admin"  or null
 *     login()  : stores auth data
 *     logout() : clears auth data
 *   }
 */

import { createContext, useContext, useState } from 'react'

// 1. Create the context object
const AuthContext = createContext(null)

// 2. Provider component – wraps the whole app in main.jsx
export function AuthProvider({ children }) {
  // Initialise from localStorage so the user stays logged in after a page refresh
  const [customer, setCustomer] = useState(() => {
    try {
      const stored = localStorage.getItem('sp_customer')
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  })

  const [token, setToken] = useState(() => localStorage.getItem('sp_token') || null)

  const [role, setRole] = useState(() => localStorage.getItem('sp_role') || null)

  /*
   * login(data)
   * data = { customer: {...}, token: "...", role: "..." }
   * Called after a successful /api/v1/auth/login response.
   */
  function login(data) {
    setCustomer(data.customer)
    setToken(data.token)
    setRole(data.role)

    // Persist to localStorage
    localStorage.setItem('sp_customer', JSON.stringify(data.customer))
    localStorage.setItem('sp_token', data.token)
    localStorage.setItem('sp_role', data.role)
  }

  /*
   * logout()
   * Clears all auth state and removes localStorage entries.
   */
  function logout() {
    setCustomer(null)
    setToken(null)
    setRole(null)

    localStorage.removeItem('sp_customer')
    localStorage.removeItem('sp_token')
    localStorage.removeItem('sp_role')
  }

  // The value available to every child component via useAuth()
  const value = { customer, token, role, login, logout }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// 3. Custom hook – cleaner to use than raw useContext(AuthContext)
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>')
  }
  return ctx
}
