import express from 'express'
import {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject
} from '../controllers/projectController.js'
import { authenticate, optionalAuth, requireAdmin } from '../middleware/auth.js'

const router = express.Router()

// Public routes
router.get('/', optionalAuth, getProjects)
router.get('/:id', optionalAuth, getProject)

// Admin only routes
router.post('/', authenticate, requireAdmin, createProject)
router.put('/:id', authenticate, requireAdmin, updateProject)
router.delete('/:id', authenticate, requireAdmin, deleteProject)

export default router

