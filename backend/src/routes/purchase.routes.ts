import { Router } from 'express'
import {
  createPurchase,
  getAllPurchases,
  createSupplier,
  getAllSuppliers
} from '../controllers/purchase.controller'
import { protect, authorize } from '../middleware/auth.middleware'

const router = Router()

router.post('/', protect, authorize('SUPER_ADMIN', 'ADMIN', 'MANAGER'), createPurchase)
router.get('/', protect, getAllPurchases)
router.post('/suppliers', protect, authorize('SUPER_ADMIN', 'ADMIN'), createSupplier)
router.get('/suppliers', protect, getAllSuppliers)

export default router