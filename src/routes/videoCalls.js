import express from 'express'
import { authenticate } from '../middleware/auth.js'
import {
  startVideoCall,
  acceptVideoCall,
  endVideoCall,
  getVideoCallHistory,
  getActiveVideoCall
} from '../controllers/videoCallController.js'

const router = express.Router()

router.post('/', authenticate, startVideoCall)
router.get('/active', authenticate, getActiveVideoCall)
router.get('/history', authenticate, getVideoCallHistory)
router.post('/:callId/accept', authenticate, acceptVideoCall)
router.post('/:callId/end', authenticate, endVideoCall)

export default router

