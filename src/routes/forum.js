import express from 'express'
import {
  getTopics,
  getTopic,
  createTopic,
  updateTopic,
  deleteTopic,
  createReply,
  updateReply,
  deleteReply
} from '../controllers/forumController.js'
import { authenticate, optionalAuth, requireAdmin } from '../middleware/auth.js'

const router = express.Router()

// Topics
router.get('/topics', optionalAuth, getTopics)
router.get('/topics/:id', optionalAuth, getTopic)
router.post('/topics', authenticate, createTopic) // All authenticated users can create topics
router.put('/topics/:id', authenticate, updateTopic)
router.delete('/topics/:id', authenticate, deleteTopic)

// Replies
router.post('/topics/:topicId/replies', authenticate, createReply)
router.put('/replies/:id', authenticate, updateReply)
router.delete('/replies/:id', authenticate, deleteReply)

export default router

