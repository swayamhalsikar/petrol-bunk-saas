import { Router } from 'express'
import {
  getDashboardStats,
  getSalesReport,
  getStockReport
} from '../controllers/report.controller'
import { protect } from '../middleware/auth.middleware'

const router = Router()

router.get('/dashboard', protect, getDashboardStats)
router.get('/sales', protect, getSalesReport)
router.get('/stock', protect, getStockReport)

export default router