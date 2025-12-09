import express from 'express'
import {
  getTestimonials,
  createTestimonial,
  likeTestimonial,
  commentTestimonial,
  deleteTestimonial
} from '../controllers/testimonialController.js'
import { authenticate, optionalAuth } from '../middleware/auth.js'

const router = express.Router()

router.get('/', optionalAuth, getTestimonials)
router.post('/', authenticate, createTestimonial)
router.post('/:id/like', authenticate, likeTestimonial)
router.post('/:id/comments', authenticate, commentTestimonial)
router.delete('/:id', authenticate, deleteTestimonial)

export default router

