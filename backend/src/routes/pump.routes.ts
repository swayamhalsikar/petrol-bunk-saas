import { Router } from 'express'
import { createPump, getAllPumps } from '../controllers/pump.controller'
import { protect, authorize } from '../middleware/auth.middleware'

const router = Router()

router.post('/', protect, authorize('SUPER_ADMIN', 'ADMIN'), createPump)
router.get('/', protect, getAllPumps)

export default router