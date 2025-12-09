import express from 'express'
import {
  getChallenges,
  getChallenge,
  createChallenge,
  updateChallenge,
  deleteChallenge
} from '../controllers/challengeController.js'
import { authenticate, optionalAuth, requireAdmin } from '../middleware/auth.js'

const router = express.Router()

// Public routes
router.get('/', optionalAuth, getChallenges)
router.get('/:id', optionalAuth, getChallenge)

// Admin only routes
router.post('/', authenticate, requireAdmin, createChallenge)
router.put('/:id', authenticate, requireAdmin, updateChallenge)
router.delete('/:id', authenticate, requireAdmin, deleteChallenge)

export default router

