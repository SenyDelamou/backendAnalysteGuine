import express from 'express'
import {
  getProjectMembers,
  joinProject,
  leaveProject,
  updateMemberRole
} from '../controllers/projectMemberController.js'
import { authenticate } from '../middleware/auth.js'

const router = express.Router()

// All routes require authentication
router.get('/:projectId/members', authenticate, getProjectMembers)
router.post('/:projectId/join', authenticate, joinProject)
router.post('/:projectId/leave', authenticate, leaveProject)
router.put('/:projectId/members/:memberId/role', authenticate, updateMemberRole)

export default router

