import express from 'express'
import { authenticate } from '../middleware/auth.js'
import {
  getOrCreateChatRoom,
  getCoachingChatMessages,
  sendCoachingChatMessage,
  getCommunityChatMessages,
  sendCommunityChatMessage,
  getUserChatRooms
} from '../controllers/chatController.js'

const router = express.Router()

// Coaching chat routes
router.get('/coaching/:requestId', authenticate, getCoachingChatMessages)
router.post('/coaching', authenticate, sendCoachingChatMessage)

// Community chat routes
router.get('/community', getCommunityChatMessages)
router.post('/community', authenticate, sendCommunityChatMessage)

// Chat rooms
router.get('/rooms', authenticate, getUserChatRooms)
router.get('/rooms/:otherUserId', authenticate, getOrCreateChatRoom)

export default router

