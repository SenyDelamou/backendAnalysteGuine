import express from 'express'
import {
  getUsers,
  getUser,
  createUserByAdmin,
  updateUser,
  deleteUser,
  getUserStats
} from '../controllers/userController.js'
import { authenticate, requireAdmin, optionalAuth } from '../middleware/auth.js'
import { validatePagination, validateCreateUser, validateUpdateUser } from '../middleware/validator.js'

const router = express.Router()

// Public routes (with optional auth for admin fields)
router.get('/', optionalAuth, validatePagination, getUsers)
router.get('/:id', optionalAuth, getUser)
router.get('/:id/stats', getUserStats)

// Admin-only routes
router.post('/', authenticate, requireAdmin, validateCreateUser, createUserByAdmin)
router.put('/:id', authenticate, validateUpdateUser, updateUser)
router.delete('/:id', authenticate, requireAdmin, deleteUser)

export default router

