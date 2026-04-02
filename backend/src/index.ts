import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import authRoutes from './routes/auth.routes'
import outletRoutes from './routes/outlet.routes'
import productRoutes from './routes/product.routes'
import tankRoutes from './routes/tank.routes'
import shiftRoutes from './routes/shift.routes'
import saleRoutes from './routes/sale.routes'
import pumpRoutes from './routes/pump.routes'
import customerRoutes from './routes/customer.routes'
import staffRoutes from './routes/staff.routes'
import purchaseRoutes from './routes/purchase.routes'
import expenseRoutes from './routes/expense.routes'
import reportRoutes from './routes/report.routes'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.get('/', (req, res) => {
  res.json({
    message: 'Petrol Bunk API is running!',
    version: '1.0.0',
    status: 'OK',
    endpoints: [
      '/api/auth',
      '/api/outlets',
      '/api/products',
      '/api/tanks',
      '/api/pumps',
      '/api/shifts',
      '/api/sales',
      '/api/customers',
      '/api/staff',
      '/api/purchases',
      '/api/expenses',
      '/api/reports'
    ]
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/outlets', outletRoutes)
app.use('/api/products', productRoutes)
app.use('/api/tanks', tankRoutes)
app.use('/api/pumps', pumpRoutes)
app.use('/api/shifts', shiftRoutes)
app.use('/api/sales', saleRoutes)
app.use('/api/customers', customerRoutes)
app.use('/api/staff', staffRoutes)
app.use('/api/purchases', purchaseRoutes)
app.use('/api/expenses', expenseRoutes)
app.use('/api/reports', reportRoutes)

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
  console.log(`Total API endpoints: 12 modules ready!`)
})

export default app