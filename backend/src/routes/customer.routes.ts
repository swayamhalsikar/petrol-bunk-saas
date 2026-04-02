import { Router } from 'express'
import {
  createCustomer,
  getAllCustomers,
  getCustomerById,
  updateCustomer,
  addLoyaltyPoints,
  deleteCustomer
} from '../controllers/customer.controller'
import { protect, authorize } from '../middleware/auth.middleware'

const router = Router()

router.post('/', protect, createCustomer)
router.get('/', protect, getAllCustomers)
router.get('/:id', protect, getCustomerById)
router.put('/:id', protect, updateCustomer)
router.put('/:id/loyalty', protect, addLoyaltyPoints)
router.delete('/:id', protect, authorize('SUPER_ADMIN', 'ADMIN'), deleteCustomer)

export default router