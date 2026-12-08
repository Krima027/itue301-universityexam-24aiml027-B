/*
 * controllers/authController.js
 * ------------------------------
 * Handles:
 *   POST /api/v1/auth/register
 *   POST /api/v1/auth/login
 *
 * Security rules:
 *   - Hash passwords using bcrypt (never store plain text).
 *   - Always assign role "customer" on registration (ignore client-supplied role).
 *   - JWT contains { id, role }, expires in 1 hour.
 *   - Never return the password hash in any response.
 */

import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import Customer from '../models/Customer.js'

// ── POST /api/v1/auth/register ────────────────────────────────────────────────
export async function register(req, res, next) {
  try {
    const { name, email, password, phone } = req.body

    // Basic validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email and password are required.',
      })
    }

    // Check if email already exists
    const existing = await Customer.findOne({ email: email.toLowerCase() })
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with that email already exists.',
      })
    }

    // Hash the password (salt rounds = 10)
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create the customer — role is ALWAYS "customer" (exam rule)
    const customer = await Customer.create({
      name,
      email,
      password: hashedPassword,
      phone: phone || undefined,
      role: 'customer',   // ignore any role sent by client
    })

    // Return success without password
    return res.status(201).json({
      success: true,
      message: 'Registration successful. You can now log in.',
      customer: {
        id:    customer._id,
        name:  customer.name,
        email: customer.email,
        role:  customer.role,
      },
    })
  } catch (err) {
    next(err)   // passed to globalErrorHandler
  }
}

// ── POST /api/v1/auth/login ───────────────────────────────────────────────────
export async function login(req, res, next) {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      })
    }

    // select('+password') needed because password has select: false in schema
    const customer = await Customer.findOne({ email: email.toLowerCase() }).select('+password')

    if (!customer) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    // Compare provided password with stored hash
    const isMatch = await bcrypt.compare(password, customer.password)
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    // Generate JWT — payload: { id, role }, expiry: 1 hour
    const token = jwt.sign(
      { id: customer._id, role: customer.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    )

    // Return token and customer info (no password hash)
    return res.status(200).json({
      success: true,
      token,
      customer: {
        id:    customer._id,
        name:  customer.name,
        email: customer.email,
        role:  customer.role,
      },
    })
  } catch (err) {
    next(err)
  }
}
