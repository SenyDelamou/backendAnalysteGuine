import express from 'express'
import { authenticate, requireAdmin } from '../middleware/auth.js'
import {
  getUserDashboardStats,
  getAdminDashboardStats,
  getHomeStats
} from '../controllers/statsController.js'

const router = express.Router()

router.get('/home', getHomeStats)
router.get('/dashboard', authenticate, getUserDashboardStats)
router.get('/admin', authenticate, requireAdmin, getAdminDashboardStats)

export default router

