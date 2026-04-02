import { Router } from 'express'
import {
  openShift,
  closeShift,
  getAllShifts,
  getShiftById
} from '../controllers/shift.controller'
import { protect } from '../middleware/auth.middleware'

const router = Router()

router.post('/open', protect, openShift)
router.put('/:id/close', protect, closeShift)
router.get('/', protect, getAllShifts)
router.get('/:id', protect, getShiftById)

export default router