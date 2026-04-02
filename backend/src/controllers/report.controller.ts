import { Request, Response } from 'express'
import prisma from '../services/prisma'

export const getDashboardStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const { outletId } = req.query

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayEnd = new Date()
    todayEnd.setHours(23, 59, 59, 999)

    const where: any = {}
    if (outletId) where.outletId = outletId

    // Today's sales
    const todaySales = await prisma.sale.findMany({
      where: { ...where, createdAt: { gte: today, lte: todayEnd } },
      include: { items: true }
    })

    const todayRevenue = todaySales.reduce((sum, s) => sum + s.netAmount, 0)
    const todayVolume = todaySales.reduce((sum, s) =>
      sum + s.items.reduce((si, i) => si + i.quantity, 0), 0)

    // Total customers
    const totalCustomers = await prisma.customer.count({ where })

    // Tank levels
    const tanks = await prisma.tank.findMany({
      where: outletId ? { outletId: outletId as string } : {},
      include: { product: { select: { name: true } } }
    })

    // Recent sales
    const recentSales = await prisma.sale.findMany({
      where,
      include: {
        items: { include: { product: { select: { name: true } } } },
        operator: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 5
    })

    // Monthly revenue (last 6 months)
    const monthlyData = []
    for (let i = 5; i >= 0; i--) {
      const date = new Date()
      date.setMonth(date.getMonth() - i)
      const start = new Date(date.getFullYear(), date.getMonth(), 1)
      const end = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59)

      const monthlySales = await prisma.sale.findMany({
        where: { ...where, createdAt: { gte: start, lte: end } }
      })

      const revenue = monthlySales.reduce((sum, s) => sum + s.netAmount, 0)
      monthlyData.push({
        month: start.toLocaleString('default', { month: 'short' }),
        year: start.getFullYear(),
        revenue: parseFloat(revenue.toFixed(2)),
        transactions: monthlySales.length
      })
    }

    res.status(200).json({
      today: {
        revenue: parseFloat(todayRevenue.toFixed(2)),
        transactions: todaySales.length,
        volume: parseFloat(todayVolume.toFixed(2))
      },
      totalCustomers,
      tankLevels: tanks.map(t => ({
        name: t.name,
        product: t.product.name,
        currentStock: t.currentStock,
        capacityL: t.capacityL,
        percentage: parseFloat(((t.currentStock / t.capacityL) * 100).toFixed(1))
      })),
      recentSales,
      monthlyData
    })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const getSalesReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const { outletId, startDate, endDate } = req.query

    const start = startDate ? new Date(startDate as string) : new Date(new Date().setDate(1))
    start.setHours(0, 0, 0, 0)
    const end = endDate ? new Date(endDate as string) : new Date()
    end.setHours(23, 59, 59, 999)

    const sales = await prisma.sale.findMany({
      where: {
        ...(outletId ? { outletId: outletId as string } : {}),
        createdAt: { gte: start, lte: end }
      },
      include: {
        items: { include: { product: { select: { name: true, code: true } } } },
        operator: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' }
    })

    const totalRevenue = sales.reduce((sum, s) => sum + s.netAmount, 0)
    const totalGST = sales.reduce((sum, s) => sum + s.gstAmount, 0)
    const totalDiscount = sales.reduce((sum, s) => sum + s.discountAmt, 0)

    const byPaymentMode: any = {}
    sales.forEach(s => {
      if (!byPaymentMode[s.paymentMode]) byPaymentMode[s.paymentMode] = { count: 0, amount: 0 }
      byPaymentMode[s.paymentMode].count++
      byPaymentMode[s.paymentMode].amount += s.netAmount
    })

    const byProduct: any = {}
    sales.forEach(s => {
      s.items.forEach(item => {
        const key = item.product.name
        if (!byProduct[key]) byProduct[key] = { quantity: 0, amount: 0, transactions: 0 }
        byProduct[key].quantity += item.quantity
        byProduct[key].amount += item.amount
        byProduct[key].transactions++
      })
    })

    res.status(200).json({
      period: { from: start, to: end },
      summary: {
        totalSales: sales.length,
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
        totalGST: parseFloat(totalGST.toFixed(2)),
        totalDiscount: parseFloat(totalDiscount.toFixed(2))
      },
      byPaymentMode,
      byProduct,
      sales
    })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const getStockReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const { outletId } = req.query

    const tanks = await prisma.tank.findMany({
      where: outletId ? { outletId: outletId as string } : {},
      include: {
        product: true,
        stockLogs: {
          orderBy: { createdAt: 'desc' },
          take: 20
        }
      }
    })

    res.status(200).json({ tanks })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}