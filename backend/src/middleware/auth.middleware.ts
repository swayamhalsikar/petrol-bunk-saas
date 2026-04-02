import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

export const protect = (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]

    if (!token) {
      return res.status(401).json({ message: 'No token, access denied' })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as any
    ;(req as any).userId = decoded.userId
    ;(req as any).role = decoded.role

    next()
  } catch (error) {
    return res.status(401).json({ message: 'Token invalid or expired' })
  }
}

export const authorize = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!roles.includes((req as any).role)) {
      return res.status(403).json({ message: 'Access denied: insufficient role' })
    }
    next()
  }
}