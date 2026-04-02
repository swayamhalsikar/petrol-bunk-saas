import { Router } from 'express'
import { createExpense, getAllExpenses, deleteExpense } from '../controllers/expense.controller'
import { protect, authorize } from '../middleware/auth.middleware'

const router = Router()

router.post('/', protect, createExpense)
router.get('/', protect, getAllExpenses)
router.delete('/:id', protect, authorize('SUPER_ADMIN', 'ADMIN'), deleteExpense)

export default router