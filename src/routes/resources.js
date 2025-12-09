import express from 'express'
import {
  getResources,
  getResource,
  createResource,
  updateResource,
  deleteResource,
  likeResource
} from '../controllers/resourceController.js'
import { authenticate, optionalAuth, requireAdmin } from '../middleware/auth.js'

const router = express.Router()

// Public routes
router.get('/', optionalAuth, getResources)
router.get('/:id', optionalAuth, getResource)

// Protected routes
router.post('/', authenticate, createResource)
router.put('/:id', authenticate, updateResource)
router.delete('/:id', authenticate, deleteResource)
router.post('/:id/like', authenticate, likeResource)

export default router

