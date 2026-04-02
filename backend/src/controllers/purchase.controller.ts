import { Request, Response } from 'express'
import prisma from '../services/prisma'

export const createPurchase = async (req: Request, res: Response): Promise<void> => {
  try {
    const { outletId, productId, tankId, supplierId, quantityL, ratePerUnit, invoiceNo, deliveryDate } = req.body

    if (!outletId || !productId || !tankId || !supplierId || !quantityL || !ratePerUnit) {
      res.status(400).json({ message: 'All fields are required' })
      return
    }

    const totalAmount = parseFloat(quantityL) * parseFloat(ratePerUnit)

    const purchase = await prisma.purchase.create({
      data: {
        outletId,
        productId,
        tankId,
        supplierId,
        quantityL: parseFloat(quantityL),
        ratePerUnit: parseFloat(ratePerUnit),
        totalAmount,
        invoiceNo,
        deliveryDate: new Date(deliveryDate),
        status: 'RECEIVED'
      }
    })

    // Update tank stock
    const tank = await prisma.tank.findUnique({ where: { id: tankId } })
    if (tank) {
      const newStock = tank.currentStock + parseFloat(quantityL)
      await prisma.tank.update({
        where: { id: tankId },
        data: { currentStock: newStock }
      })

      await prisma.stockLog.create({
        data: {
          tankId,
          type: 'STOCK_IN',
          quantity: parseFloat(quantityL),
          balanceAfter: newStock,
          note: `Purchase: ${invoiceNo || 'N/A'}`
        }
      })
    }

    res.status(201).json({ message: 'Purchase recorded successfully', purchase })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const getAllPurchases = async (req: Request, res: Response): Promise<void> => {
  try {
    const { outletId } = req.query

    const purchases = await prisma.purchase.findMany({
      where: outletId ? { outletId: outletId as string } : {},
      include: {
        product: { select: { name: true, code: true } },
        supplier: { select: { name: true } },
        tank: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' }
    })

    res.status(200).json({ purchases })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const createSupplier = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, contact, email, gstin, address } = req.body

    if (!name) {
      res.status(400).json({ message: 'Supplier name is required' })
      return
    }

    const supplier = await prisma.supplier.create({
      data: { name, contact, email, gstin, address }
    })

    res.status(201).json({ message: 'Supplier created successfully', supplier })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const getAllSuppliers = async (req: Request, res: Response): Promise<void> => {
  try {
    const suppliers = await prisma.supplier.findMany({
      orderBy: { createdAt: 'desc' }
    })
    res.status(200).json({ suppliers })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}