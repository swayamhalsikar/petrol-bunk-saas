import { Request, Response } from 'express'
import prisma from '../services/prisma'

export const createExpense = async (req: Request, res: Response): Promise<void> => {
  try {
    const { outletId, category, description, amount, date } = req.body
    const paidBy = (req as any).userId

    if (!outletId || !category || !amount || !date) {
      res.status(400).json({ message: 'All fields are required' })
      return
    }

    const expense = await prisma.expense.create({
      data: {
        outletId,
        category,
        description,
        amount: parseFloat(amount),
        paidBy,
        date: new Date(date)
      }
    })

    res.status(201).json({ message: 'Expense recorded successfully', expense })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const getAllExpenses = async (req: Request, res: Response): Promise<void> => {
  try {
    const { outletId, category } = req.query

    const where: any = {}
    if (outletId) where.outletId = outletId
    if (category) where.category = category

    const expenses = await prisma.expense.findMany({
      where,
      include: {
        paidByUser: { select: { name: true } }
      },
      orderBy: { date: 'desc' }
    })

    const total = expenses.reduce((sum, e) => sum + e.amount, 0)

    res.status(200).json({
      expenses,
      totalExpenses: parseFloat(total.toFixed(2))
    })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const deleteExpense = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    await prisma.expense.delete({ where: { id } })
    res.status(200).json({ message: 'Expense deleted successfully' })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}