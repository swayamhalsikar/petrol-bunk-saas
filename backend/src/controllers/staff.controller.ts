import { Request, Response } from 'express'
import prisma from '../services/prisma'

export const createStaff = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, phone, designation, salary, joinDate, outletId } = req.body

    if (!name || !designation || !salary || !joinDate || !outletId) {
      res.status(400).json({ message: 'All fields are required' })
      return
    }

    const staff = await prisma.staff.create({
      data: {
        name,
        phone,
        designation,
        salary: parseFloat(salary),
        joinDate: new Date(joinDate),
        outletId,
        status: 'ACTIVE'
      }
    })

    res.status(201).json({ message: 'Staff created successfully', staff })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const getAllStaff = async (req: Request, res: Response): Promise<void> => {
  try {
    const { outletId } = req.query

    const staff = await prisma.staff.findMany({
      where: outletId ? { outletId: outletId as string } : {},
      orderBy: { createdAt: 'desc' }
    })

    res.status(200).json({ staff })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const getStaffById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const staff = await prisma.staff.findUnique({
      where: { id },
      include: {
        attendance: {
          orderBy: { date: 'desc' },
          take: 30
        },
        payroll: {
          orderBy: { createdAt: 'desc' },
          take: 12
        }
      }
    })

    if (!staff) {
      res.status(404).json({ message: 'Staff not found' })
      return
    }

    res.status(200).json({ staff })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const updateStaff = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { name, phone, designation, salary, status } = req.body

    const staff = await prisma.staff.update({
      where: { id },
      data: { name, phone, designation, salary: parseFloat(salary), status }
    })

    res.status(200).json({ message: 'Staff updated successfully', staff })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const markAttendance = async (req: Request, res: Response): Promise<void> => {
  try {
    const { staffId, date, checkIn, checkOut, status } = req.body

    const attendance = await prisma.attendance.create({
      data: {
        staffId,
        date: new Date(date),
        checkIn: checkIn ? new Date(checkIn) : null,
        checkOut: checkOut ? new Date(checkOut) : null,
        status: status || 'PRESENT'
      }
    })

    res.status(201).json({ message: 'Attendance marked', attendance })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}

export const generatePayroll = async (req: Request, res: Response): Promise<void> => {
  try {
    const { staffId, month, year, deductions } = req.body

    const staff = await prisma.staff.findUnique({ where: { id: staffId } })
    if (!staff) {
      res.status(404).json({ message: 'Staff not found' })
      return
    }

    const deductionAmt = parseFloat(deductions) || 0
    const netSalary = staff.salary - deductionAmt

    const payroll = await prisma.payroll.create({
      data: {
        staffId,
        month: parseInt(month),
        year: parseInt(year),
        basicSalary: staff.salary,
        deductions: deductionAmt,
        netSalary,
        status: 'PENDING'
      }
    })

    res.status(201).json({ message: 'Payroll generated', payroll })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
}