import express from 'express'
import {
  getMentors,
  getCoachingRequests,
  createCoachingRequest,
  updateCoachingRequest
} from '../controllers/coachingController.js'
import { authenticate, optionalAuth } from '../middleware/auth.js'

const router = express.Router()

router.get('/mentors', optionalAuth, getMentors)
router.get('/requests', authenticate, getCoachingRequests)
router.post('/requests', authenticate, createCoachingRequest)
router.put('/requests/:id', authenticate, updateCoachingRequest)

export default router

