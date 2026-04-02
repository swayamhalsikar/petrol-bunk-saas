import { Request, Response } from 'express'
import prisma from '../services/prisma'

// Generate invoice number
const generateInvoiceNo = () => {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  const random = Math.floor(Math.random() * 9000) + 1000
  return `INV-${dateStr}-${random}`
}

// CREATE SALE
export const createSale = async (req: Request, res: Response): Promise<void> => {
  try {
    const { outletId, shiftId, customerId, items, paymentMode, discountAmt } = req.body
    const operatorId = (req as any).userId

    if (!outletId || !shiftId || !items || items.length === 0 || !paymentMode) {
      res.status(400).json({ message: 'All fields are required' })
      return
    }

    // Calculate totals
    let totalAmount = 0
    for (const item of items) {
      totalAmount += item.quantity * item.unitPrice
    }

    const discount = parseFloat(discountAmt) || 0
    const gstAmount = parseFloat(((totalAmount - discount) * 0.18).toFixed(2))
    const netAmount = parseFloat((totalAmount - discount).toFixed(2))

    // Create sale with items
    const sale = await prisma.sale.create({
      data: {
        invoiceNo: generateInvoiceNo(),
        outletId,
        shiftId,
        operatorId,
        customerId: customerId || null,
        totalAmount,
        discountAmt: discount,
        gstAmount,
        netAmount,
        paymentMode,
        paymentStatus: 'PAID',
        items: {
          create: items.map((item: any) => ({
            productId: item.productId,
            pumpId: item.pumpId,
            quantity: parseFloat(item.quantity),
            unitPrice: parseFloat(item.unitPrice),
            amount: parseFloat(item.quantity) * parseFloat(item.unitPrice)
          }))
        }
      },
      include: {
        items: {
          include: {
            product: { select: { name: true, code: true } }
          }
        },
        operator: { select: { name: true } },
        outlet: { select: { name: true } }
      }
    })

    // Update tank stock
    for (const item of items) {
      const pump = await prisma.pump.findUnique({
        where: { id: item.pumpId },
        select: { tankId: true }
      })

      if (pump) {
        const tank = await prisma.tank.findUnique({
          where: { id: pump.tankId }
        })

        if (tank) {
          const newStock = tank.currentStock - parseFloat(item.quantity)
          await prisma.tank.update({
            where: { id: pump.tankId },
            data: { currentStock: newStock }
          })

          await prisma.stockLog.create({
            data: {
              tankId: pump.tankId,
              type: 'STOCK_OUT',
              quantity: parseFloat(item.quantity),
              balanceAfter: newStock,
              note: `Sale: ${sale.invoiceNo}`
            }
          })
        }
      }
    }

    res.status(201).json({ message: 'Sale created successfully', sale })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

// GET ALL SALES
export const getAllSales = async (req: Request, res: Response): Promise<void> => {
  try {
    const { outletId, shiftId, date } = req.query

    const where: any = {}
    if (outletId) where.outletId = outletId
    if (shiftId) where.shiftId = shiftId
    if (date) {
      const start = new Date(date as string)
      start.setHours(0, 0, 0, 0)
      const end = new Date(date as string)
      end.setHours(23, 59, 59, 999)
      where.createdAt = { gte: start, lte: end }
    }

    const sales = await prisma.sale.findMany({
      where,
      include: {
        items: {
          include: {
            product: { select: { name: true, code: true } }
          }
        },
        operator: { select: { name: true } },
        customer: { select: { name: true, phone: true } }
      },
      orderBy: { createdAt: 'desc' }
    })

    const totalRevenue = sales.reduce((sum, sale) => sum + sale.netAmount, 0)
    const totalVolume = sales.reduce((sum, sale) => {
      return sum + sale.items.reduce((s, item) => s + item.quantity, 0)
    }, 0)

    res.status(200).json({
      sales,
      summary: {
        totalSales: sales.length,
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
        totalVolume: parseFloat(totalVolume.toFixed(2))
      }
    })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

// GET SALE BY ID
export const getSaleById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const sale = await prisma.sale.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: true,
            pump: { select: { name: true } }
          }
        },
        operator: { select: { name: true } },
        customer: { select: { name: true, phone: true } },
        outlet: { select: { name: true, address: true, gstin: true } }
      }
    })

    if (!sale) {
      res.status(404).json({ message: 'Sale not found' })
      return
    }

    res.status(200).json({ sale })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

// GET DAILY SUMMARY
export const getDailySummary = async (req: Request, res: Response): Promise<void> => {
  try {
    const { outletId, date } = req.query

    const targetDate = date ? new Date(date as string) : new Date()
    const start = new Date(targetDate)
    start.setHours(0, 0, 0, 0)
    const end = new Date(targetDate)
    end.setHours(23, 59, 59, 999)

    const sales = await prisma.sale.findMany({
      where: {
        outletId: outletId as string,
        createdAt: { gte: start, lte: end }
      },
      include: {
        items: {
          include: { product: { select: { name: true, code: true } } }
        }
      }
    })

    const totalRevenue = sales.reduce((sum, s) => sum + s.netAmount, 0)
    const totalTransactions = sales.length

    const byPaymentMode: any = {}
    sales.forEach(sale => {
      if (!byPaymentMode[sale.paymentMode]) byPaymentMode[sale.paymentMode] = 0
      byPaymentMode[sale.paymentMode] += sale.netAmount
    })

    const byProduct: any = {}
    sales.forEach(sale => {
      sale.items.forEach(item => {
        const key = item.product.name
        if (!byProduct[key]) byProduct[key] = { quantity: 0, amount: 0 }
        byProduct[key].quantity += item.quantity
        byProduct[key].amount += item.amount
      })
    })

    res.status(200).json({
      date: targetDate.toISOString().slice(0, 10),
      totalRevenue: parseFloat(totalRevenue.toFixed(2)),
      totalTransactions,
      byPaymentMode,
      byProduct
    })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}