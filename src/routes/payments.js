import express from 'express'
import { body } from 'express-validator'
import {
  createPaymentIntent,
  confirmPayment,
  getPaymentStatus,
  getUserPayments
} from '../controllers/paymentController.js'
import { authenticate } from '../middleware/auth.js'

const router = express.Router()

// Validation rules
const paymentValidation = [
  body('amount').isFloat({ min: 0 }).withMessage('Amount must be a positive number'),
  body('currency').optional().isString().withMessage('Currency must be a string'),
  body('method').isIn(['mobile-money', 'stripe']).withMessage('Payment method must be mobile-money or stripe'),
  body('phoneNumber').if(body('method').equals('mobile-money')).notEmpty().withMessage('Phone number is required for mobile money')
]

// Routes
router.post('/create-intent', authenticate, paymentValidation, createPaymentIntent)
router.post('/confirm', authenticate, confirmPayment)
router.get('/status/:transactionId', authenticate, getPaymentStatus)
router.get('/user', authenticate, getUserPayments)

export default router

