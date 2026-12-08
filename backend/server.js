/*
 * server.js
 * ---------
 * Express application entry point.
 *
 * Middleware order (exam requirement — must NOT be changed):
 *   1. requestLogger    – logs every request
 *   2. express.json()   – parses JSON body
 *   3. routers          – auth, hubs, parcels
 *   4. notFoundHandler  – 404 for unknown routes
 *   5. globalErrorHandler – catches all thrown errors
 *
 * CORS is enabled so the React frontend (localhost:5173) can call this API.
 */

import 'dotenv/config'
import express from 'express'
import { connectDB }                from './config/db.js'
import { requestLogger }            from './middleware/requestLogger.js'
import { notFoundHandler, globalErrorHandler } from './middleware/errorHandler.js'
import { registerNotificationListener }        from './listeners/notificationListener.js'

import authRoutes   from './routes/authRoutes.js'
import hubRoutes    from './routes/hubRoutes.js'
import parcelRoutes from './routes/parcelRoutes.js'

const app  = express()
const PORT = process.env.PORT || 5000

// ── CORS (allow React frontend at port 5173) ──────────────────────────────────
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') return res.sendStatus(204)
  next()
})

// ── Middleware order (exam requirement) ───────────────────────────────────────

// 1. Request logger — must be first so ALL requests are logged
app.use(requestLogger)

// 2. JSON body parser
app.use(express.json())

// 3. Routes
app.use('/api/v1/auth',    authRoutes)
app.use('/api/v1/hubs',    hubRoutes)
app.use('/api/v1/parcels', parcelRoutes)

// Health check
app.get('/', (req, res) => {
  res.json({ success: true, message: 'SwiftParcel API is running.' })
})

// 4. 404 handler — after all routes
app.use(notFoundHandler)

// 5. Global error handler — must be last (4 params)
app.use(globalErrorHandler)

// ── Start server ──────────────────────────────────────────────────────────────
async function startServer() {
  await connectDB()

  // Register notification listener ONCE at startup (exam requirement)
  registerNotificationListener()

  app.listen(PORT, () => {
    console.log(`SwiftParcel backend running on http://localhost:${PORT}`)
  })
}

startServer()
