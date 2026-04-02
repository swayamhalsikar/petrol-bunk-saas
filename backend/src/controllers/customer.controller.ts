import { Request, Response } from 'express'
import prisma from '../services/prisma'

export const createCustomer = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, phone, email, type, creditLimit, outletId } = req.body

    if (!name || !outletId) {
      res.status(400).json({ message: 'Name and outlet are required' })
      return
    }

    if (phone) {
      const existing = await prisma.customer.findUnique({ where: { phone } })
      if (existing) {
        res.status(400).json({ message: 'Phone number already registered' })
        return
      }
    }

    const customer = await prisma.customer.create({
      data: {
        name,
        phone,
        email,
        type: type || 'INDIVIDUAL',
        creditLimit: parseFloat(creditLimit) || 0,
        creditBalance: 0,
        loyaltyPoints: 0,
        outletId
      }
    })

    res.status(201).json({ message: 'Customer created successfully', customer })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const getAllCustomers = async (req: Request, res: Response): Promise<void> => {
  try {
    const { outletId, type } = req.query

    const where: any = {}
    if (outletId) where.outletId = outletId
    if (type) where.type = type

    const customers = await prisma.customer.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    })

    res.status(200).json({ customers })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const getCustomerById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        sales: {
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    })

    if (!customer) {
      res.status(404).json({ message: 'Customer not found' })
      return
    }

    res.status(200).json({ customer })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const updateCustomer = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { name, phone, email, type, creditLimit } = req.body

    const customer = await prisma.customer.update({
      where: { id },
      data: { name, phone, email, type, creditLimit: parseFloat(creditLimit) || 0 }
    })

    res.status(200).json({ message: 'Customer updated successfully', customer })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const addLoyaltyPoints = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { points } = req.body

    const customer = await prisma.customer.update({
      where: { id },
      data: { loyaltyPoints: { increment: parseInt(points) } }
    })

    res.status(200).json({ message: 'Loyalty points added', customer })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const deleteCustomer = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    await prisma.customer.delete({ where: { id } })
    res.status(200).json({ message: 'Customer deleted successfully' })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}