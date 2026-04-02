import { Request, Response } from 'express'
import prisma from '../services/prisma'

export const openShift = async (req: Request, res: Response): Promise<void> => {
  try {
    const { outletId, openingCash } = req.body
    const operatorId = (req as any).userId

    if (!outletId) {
      res.status(400).json({ message: 'Outlet ID is required' })
      return
    }

    const existingShift = await prisma.shift.findFirst({
      where: { outletId, operatorId, status: 'OPEN' }
    })

    if (existingShift) {
      res.status(400).json({ message: 'You already have an open shift' })
      return
    }

    const shift = await prisma.shift.create({
      data: {
        outletId,
        operatorId,
        startTime: new Date(),
        status: 'OPEN',
        openingCash: parseFloat(openingCash) || 0
      }
    })

    res.status(201).json({ message: 'Shift opened successfully', shift })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const closeShift = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { closingCash, notes } = req.body

    const shift = await prisma.shift.update({
      where: { id },
      data: {
        status: 'CLOSED',
        endTime: new Date(),
        closingCash: parseFloat(closingCash) || 0,
        notes
      }
    })

    res.status(200).json({ message: 'Shift closed successfully', shift })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const getAllShifts = async (req: Request, res: Response): Promise<void> => {
  try {
    const { outletId } = req.query

    const shifts = await prisma.shift.findMany({
      where: outletId ? { outletId: outletId as string } : {},
      include: {
        operator: { select: { name: true, email: true } },
        outlet: { select: { name: true } }
      },
      orderBy: { startTime: 'desc' }
    })

    res.status(200).json({ shifts })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const getShiftById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const shift = await prisma.shift.findUnique({
      where: { id },
      include: {
        operator: { select: { name: true, email: true } },
        outlet: { select: { name: true } },
        sales: true
      }
    })

    if (!shift) {
      res.status(404).json({ message: 'Shift not found' })
      return
    }

    res.status(200).json({ shift })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}