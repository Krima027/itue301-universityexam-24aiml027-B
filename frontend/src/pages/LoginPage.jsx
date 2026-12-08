/*
 * LoginPage.jsx
 * -------------
 * Handles both Login and Register.
 * Actual API calls are wired in Task 2.
 * In Task 1 the form is fully controlled (useState) and validates inputs.
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()

  // Toggle between "login" and "register" modes
  const [mode, setMode] = useState('login')

  // Controlled form fields
  const [name, setName]       = useState('')
  const [email, setEmail]     = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone]     = useState('')

  // UI state
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [success, setSuccess] = useState('')

  // Reset messages when switching mode
  function switchMode(newMode) {
    setMode(newMode)
    setError('')
    setSuccess('')
    setName('')
    setEmail('')
    setPassword('')
    setPhone('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    // Basic client-side validation
    if (!email.trim() || !password.trim()) {
      setError('Email and password are required.')
      return
    }
    if (mode === 'register' && !name.trim()) {
      setError('Name is required for registration.')
      return
    }

    setLoading(true)

    try {
      /*
       * Task 2 will replace this block with the actual API call.
       * For now it shows a placeholder message so the UI is testable.
       */
      const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

      const endpoint =
        mode === 'login'
          ? `${API}/api/v1/auth/login`
          : `${API}/api/v1/auth/register`

      const body =
        mode === 'login'
          ? { email, password }
          : { name, email, password, phone }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Something went wrong. Please try again.')
        return
      }

      if (mode === 'register') {
        setSuccess('Account created! You can now log in.')
        switchMode('login')
        return
      }

      // Successful login → store in context and navigate
      login({
        customer: data.customer,
        token: data.token,
        role: data.customer.role,
      })

      // Redirect based on role
      if (data.customer.role === 'agent') {
        navigate('/agent')
      } else {
        navigate('/my-parcels')
      }
    } catch (err) {
      setError('Could not connect to the server. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-wrapper">
      <div className="login-box">
        {/* Logo / Brand */}
        <div className="login-logo">
          <h1>Swift<span>Parcel</span></h1>
          <p>Courier Booking &amp; Tracking System</p>
        </div>

        <h2 style={{ textAlign: 'center', marginBottom: '1.2rem', color: 'var(--navy)', fontSize: '1.1rem' }}>
          {mode === 'login' ? 'Sign In' : 'Create Account'}
        </h2>

        {/* Error / Success alerts */}
        {error   && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          {/* Name field – only on register */}
          {mode === 'register' && (
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </div>
          )}

          {/* Email */}
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>

          {/* Password */}
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>

          {/* Phone – only on register */}
          {mode === 'register' && (
            <div className="form-group">
              <label htmlFor="phone">Phone (optional)</label>
              <input
                id="phone"
                type="tel"
                placeholder="9876543210"
                value={phone}
                onChange={e => setPhone(e.target.value)}
              />
            </div>
          )}

          <button
            type="submit"
            className="btn-primary"
            style={{ width: '100%', marginTop: '0.5rem' }}
            disabled={loading}
          >
            {loading
              ? (mode === 'login' ? 'Signing in…' : 'Creating account…')
              : (mode === 'login' ? 'Sign In' : 'Register')}
          </button>
        </form>

        {/* Toggle between login and register */}
        <div className="login-toggle">
          {mode === 'login' ? (
            <>
              Don't have an account?{' '}
              <button onClick={() => switchMode('register')}>Register</button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button onClick={() => switchMode('login')}>Sign In</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default LoginPage
