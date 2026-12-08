/*
 * NavBar.jsx
 * ----------
 * Top navigation bar shown on all pages except Login.
 * Links shown depend on the user's role.
 */

import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function NavBar() {
  const { customer, role, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  // Do not render navbar if nobody is logged in
  if (!customer) return null

  return (
    <nav className="navbar">
      {/* Brand / Logo */}
      <span className="navbar-brand">
        Swift<span>Parcel</span>
      </span>

      {/* Navigation Links */}
      <ul className="navbar-links">
        {/* customer and admin can book parcels */}
        {(role === 'customer' || role === 'admin') && (
          <li>
            <Link to="/book">Book Parcel</Link>
          </li>
        )}

        {/* customer and admin can view their parcels */}
        {(role === 'customer' || role === 'admin') && (
          <li>
            <Link to="/my-parcels">My Parcels</Link>
          </li>
        )}

        {/* only agents see the agent panel link */}
        {role === 'agent' && (
          <li>
            <Link to="/agent">Agent Panel</Link>
          </li>
        )}

        {/* Logged-in user display */}
        <li style={{ color: '#ccc', fontSize: '0.88rem' }}>
          {customer.name}
        </li>

        {/* Logout button */}
        <li>
          <button className="navbar-logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </li>
      </ul>
    </nav>
  )
}

export default NavBar
