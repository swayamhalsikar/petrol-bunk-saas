import { Router } from 'express'
import {
  createStaff,
  getAllStaff,
  getStaffById,
  updateStaff,
  markAttendance,
  generatePayroll
} from '../controllers/staff.controller'
import { protect, authorize } from '../middleware/auth.middleware'

const router = Router()

router.post('/', protect, authorize('SUPER_ADMIN', 'ADMIN', 'MANAGER'), createStaff)
router.get('/', protect, getAllStaff)
router.get('/:id', protect, getStaffById)
router.put('/:id', protect, authorize('SUPER_ADMIN', 'ADMIN', 'MANAGER'), updateStaff)
router.post('/attendance', protect, markAttendance)
router.post('/payroll', protect, authorize('SUPER_ADMIN', 'ADMIN'), generatePayroll)

export default router