import { Request, Response } from 'express'
import prisma from '../services/prisma'

export const createTank = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, capacityL, outletId, productId } = req.body

    if (!name || !capacityL || !outletId || !productId) {
      res.status(400).json({ message: 'All fields are required' })
      return
    }

    const tank = await prisma.tank.create({
      data: {
        name,
        capacityL: parseFloat(capacityL),
        currentStock: 0,
        outletId,
        productId
      }
    })

    res.status(201).json({ message: 'Tank created successfully', tank })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const getAllTanks = async (req: Request, res: Response): Promise<void> => {
  try {
    const { outletId } = req.query

    const tanks = await prisma.tank.findMany({
      where: outletId ? { outletId: outletId as string } : {},
      include: {
        product: true,
        outlet: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' }
    })

    res.status(200).json({ tanks })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const getTankById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const tank = await prisma.tank.findUnique({
      where: { id },
      include: {
        product: true,
        outlet: { select: { name: true } },
        pumps: true
      }
    })

    if (!tank) {
      res.status(404).json({ message: 'Tank not found' })
      return
    }

    res.status(200).json({ tank })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const updateTankStock = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { currentStock } = req.body

    const tank = await prisma.tank.update({
      where: { id },
      data: { currentStock: parseFloat(currentStock) }
    })

    res.status(200).json({ message: 'Tank stock updated', tank })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const deleteTank = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    await prisma.tank.delete({ where: { id } })
    res.status(200).json({ message: 'Tank deleted successfully' })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}