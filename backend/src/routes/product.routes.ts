import { Router } from 'express'
import {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct
} from '../controllers/product.controller'
import { protect, authorize } from '../middleware/auth.middleware'

const router = Router()

router.post('/', protect, authorize('SUPER_ADMIN', 'ADMIN'), createProduct)
router.get('/', protect, getAllProducts)
router.get('/:id', protect, getProductById)
router.put('/:id', protect, authorize('SUPER_ADMIN', 'ADMIN'), updateProduct)
router.delete('/:id', protect, authorize('SUPER_ADMIN'), deleteProduct)

export default router