import { Request, Response } from 'express'
import prisma from '../services/prisma'

export const createProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, code, unit, hsnCode, gstRate } = req.body

    if (!name || !code || !unit) {
      res.status(400).json({ message: 'Name, code and unit are required' })
      return
    }

    const existing = await prisma.product.findUnique({ where: { code } })
    if (existing) {
      res.status(400).json({ message: 'Product code already exists' })
      return
    }

    const product = await prisma.product.create({
      data: { name, code, unit, hsnCode, gstRate: gstRate || 0 }
    })

    res.status(201).json({ message: 'Product created successfully', product })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const getAllProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' }
    })
    res.status(200).json({ products })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const getProductById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const product = await prisma.product.findUnique({ where: { id } })

    if (!product) {
      res.status(404).json({ message: 'Product not found' })
      return
    }

    res.status(200).json({ product })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const updateProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { name, code, unit, hsnCode, gstRate } = req.body

    const product = await prisma.product.update({
      where: { id },
      data: { name, code, unit, hsnCode, gstRate }
    })

    res.status(200).json({ message: 'Product updated successfully', product })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const deleteProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    await prisma.product.delete({ where: { id } })
    res.status(200).json({ message: 'Product deleted successfully' })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}