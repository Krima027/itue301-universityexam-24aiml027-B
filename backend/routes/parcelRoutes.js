/*
 * routes/parcelRoutes.js
 * -----------------------
 * POST  /api/v1/parcels              – customer books a parcel
 * GET   /api/v1/parcels/my           – customer views their parcels
 * PATCH /api/v1/parcels/:id/cancel   – customer cancels a booked parcel
 * PATCH /api/v1/parcels/:id/status   – agent updates parcel status
 *
 * IMPORTANT: /my must be declared BEFORE /:id
 * Otherwise Express would treat "my" as a MongoDB ObjectId and throw CastError.
 */

import { Router } from 'express'
import {
  bookParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
} from '../controllers/parcelController.js'
import { authGuard }     from '../middleware/authGuard.js'
import { authorize }     from '../middleware/authorize.js'
import { validateParcel } from '../middleware/validateParcel.js'

const router = Router()

// All parcel routes require authentication
router.post('/',        authGuard, authorize('customer', 'admin'), validateParcel, bookParcel)
router.get('/my',       authGuard, getMyParcels)
router.patch('/:id/cancel', authGuard, authorize('customer', 'admin'), cancelParcel)
router.patch('/:id/status', authGuard, authorize('agent', 'admin'),    updateParcelStatus)

export default router
