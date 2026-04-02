import { Router } from 'express'
import {
  createOutlet,
  getAllOutlets,
  getOutletById,
  updateOutlet,
  deleteOutlet
} from '../controllers/outlet.controller'
import { protect, authorize } from '../middleware/auth.middleware'

const router = Router()

router.post('/', protect, authorize('SUPER_ADMIN', 'ADMIN'), createOutlet)
router.get('/', protect, getAllOutlets)
router.get('/:id', protect, getOutletById)
router.put('/:id', protect, authorize('SUPER_ADMIN', 'ADMIN'), updateOutlet)
router.delete('/:id', protect, authorize('SUPER_ADMIN'), deleteOutlet)

export default router