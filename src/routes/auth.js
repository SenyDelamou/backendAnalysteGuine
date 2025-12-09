import express from 'express'
import {
  register,
  login,
  getMe,
  updateProfile,
  changePassword
} from '../controllers/authController.js'
import { authenticate } from '../middleware/auth.js'
import { authLimiter } from '../middleware/rateLimiter.js'
import { validateRegister, validateLogin } from '../middleware/validator.js'

const router = express.Router()

// Routes avec rate limiting et validation
router.post('/register', authLimiter, validateRegister, register)
router.post('/login', authLimiter, validateLogin, login)
router.get('/me', authenticate, getMe)
router.put('/profile', authenticate, updateProfile)
router.put('/password', authenticate, changePassword)

export default router

