import { Request, Response } from 'express'
import prisma from '../services/prisma'

// CREATE OUTLET
export const createOutlet = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, address, city, state, phone, gstin } = req.body

    if (!name || !address || !city || !state || !phone) {
      res.status(400).json({ message: 'All fields are required' })
      return
    }

    const outlet = await prisma.outlet.create({
      data: { name, address, city, state, phone, gstin }
    })

    res.status(201).json({ message: 'Outlet created successfully', outlet })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

// GET ALL OUTLETS
export const getAllOutlets = async (req: Request, res: Response): Promise<void> => {
  try {
    const outlets = await prisma.outlet.findMany({
      orderBy: { createdAt: 'desc' }
    })
    res.status(200).json({ outlets })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

// GET SINGLE OUTLET
export const getOutletById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const outlet = await prisma.outlet.findUnique({
      where: { id },
      include: {
        tanks: true,
        pumps: true,
        staff: true
      }
    })

    if (!outlet) {
      res.status(404).json({ message: 'Outlet not found' })
      return
    }

    res.status(200).json({ outlet })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

// UPDATE OUTLET
export const updateOutlet = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { name, address, city, state, phone, gstin } = req.body

    const outlet = await prisma.outlet.update({
      where: { id },
      data: { name, address, city, state, phone, gstin }
    })

    res.status(200).json({ message: 'Outlet updated successfully', outlet })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

// DELETE OUTLET
export const deleteOutlet = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    await prisma.outlet.delete({ where: { id } })

    res.status(200).json({ message: 'Outlet deleted successfully' })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}