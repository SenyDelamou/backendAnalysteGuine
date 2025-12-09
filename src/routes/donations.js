import express from 'express'
import {
  getDonations,
  getDonation,
  createDonation,
  getDonationStats,
  getRecentDonations
} from '../controllers/donationController.js'
import { authenticate, optionalAuth } from '../middleware/auth.js'

const router = express.Router()

// Public routes
router.get('/stats', getDonationStats)
router.get('/recent', getRecentDonations)
router.get('/', optionalAuth, getDonations)
router.get('/:id', optionalAuth, getDonation)

// Authenticated routes
router.post('/', optionalAuth, createDonation)

export default router

