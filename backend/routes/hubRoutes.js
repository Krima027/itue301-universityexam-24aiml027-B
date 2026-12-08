/*
 * routes/hubRoutes.js
 * --------------------
 * GET   /api/v1/hubs       – public (cached in Task 5)
 * PATCH /api/v1/hubs/:id   – agent or admin only
 */

import { Router } from 'express'
import { getHubs, updateHub } from '../controllers/hubController.js'
import { authGuard }  from '../middleware/authGuard.js'
import { authorize }  from '../middleware/authorize.js'

const router = Router()

router.get('/',     getHubs)
router.patch('/:id', authGuard, authorize('agent', 'admin'), updateHub)

export default router
