import { Router } from 'express'
import {
  createSale,
  getAllSales,
  getSaleById,
  getDailySummary
} from '../controllers/sale.controller'
import { protect } from '../middleware/auth.middleware'

const router = Router()

router.post('/', protect, createSale)
router.get('/', protect, getAllSales)
router.get('/summary/daily', protect, getDailySummary)
router.get('/:id', protect, getSaleById)

export default router