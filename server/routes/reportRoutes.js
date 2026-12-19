import express from 'express'
import { getReports, exportReports } from '../controllers/reportController.js'
import { protect, requireRole } from '../middleware/authMiddleware.js'

const reportRouter = express.Router()

reportRouter.get('/', protect, requireRole('hotelOwner', 'admin'), getReports)
reportRouter.get('/export', protect, requireRole('hotelOwner', 'admin'), exportReports)

export default reportRouter
