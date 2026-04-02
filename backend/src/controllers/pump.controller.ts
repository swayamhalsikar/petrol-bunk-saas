import { Request, Response } from 'express'
import prisma from '../services/prisma'

export const createPump = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, nozzles, outletId, tankId } = req.body

    if (!name || !outletId || !tankId) {
      res.status(400).json({ message: 'All fields are required' })
      return
    }

    const pump = await prisma.pump.create({
      data: {
        name,
        nozzles: parseInt(nozzles) || 1,
        outletId,
        tankId,
        isActive: true
      }
    })

    res.status(201).json({ message: 'Pump created successfully', pump })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const getAllPumps = async (req: Request, res: Response): Promise<void> => {
  try {
    const { outletId } = req.query

    const pumps = await prisma.pump.findMany({
      where: outletId ? { outletId: outletId as string } : {},
      include: {
        tank: { include: { product: true } },
        outlet: { select: { name: true } }
      }
    })

    res.status(200).json({ pumps })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}