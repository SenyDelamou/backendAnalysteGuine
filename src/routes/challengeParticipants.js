import express from 'express'
import {
  getChallengeParticipants,
  joinChallenge,
  leaveChallenge
} from '../controllers/challengeParticipantController.js'
import { authenticate } from '../middleware/auth.js'

const router = express.Router()

// All routes require authentication
router.get('/:challengeId/participants', authenticate, getChallengeParticipants)
router.post('/:challengeId/join', authenticate, joinChallenge)
router.post('/:challengeId/leave', authenticate, leaveChallenge)

export default router

