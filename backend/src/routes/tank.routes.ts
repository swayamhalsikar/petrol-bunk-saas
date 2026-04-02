import { Router } from 'express'
import {
  createTank,
  getAllTanks,
  getTankById,
  updateTankStock,
  deleteTank
} from '../controllers/tank.controller'
import { protect, authorize } from '../middleware/auth.middleware'

const router = Router()

router.post('/', protect, authorize('SUPER_ADMIN', 'ADMIN'), createTank)
router.get('/', protect, getAllTanks)
router.get('/:id', protect, getTankById)
router.put('/:id/stock', protect, authorize('SUPER_ADMIN', 'ADMIN', 'MANAGER'), updateTankStock)
router.delete('/:id', protect, authorize('SUPER_ADMIN'), deleteTank)

export default router