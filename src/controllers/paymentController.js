import prisma from '../config/database.js'
import crypto from 'crypto'

// Create payment intent
export const createPaymentIntent = async (req, res) => {
  try {
    const { amount, currency = 'GNF', method, phoneNumber } = req.body
    const userId = req.user.id

    // Validate amount (minimum 20000 GNF for membership)
    if (amount < 20000) {
      return res.status(400).json({ error: 'Minimum payment amount is 20,000 GNF' })
    }

    // Generate transaction ID
    const randomBytes = crypto.randomBytes(4).toString('hex').toUpperCase()
    const transactionId = `TXN-${Date.now()}-${randomBytes}`

    // Create payment record
    const payment = await prisma.payment.create({
      data: {
        userId,
        amount: parseFloat(amount),
        currency,
        method,
        status: 'PENDING',
        transactionId,
        phoneNumber: method === 'mobile-money' ? phoneNumber : null,
        metadata: {
          type: 'membership_fee',
          createdAt: new Date().toISOString()
        }
      }
    })

    res.json({
      success: true,
      paymentIntent: {
        id: payment.id,
        transactionId: payment.transactionId,
        amount: payment.amount,
        currency: payment.currency,
        method: payment.method,
        status: payment.status
      }
    })
  } catch (error) {
    console.error('Create payment intent error:', error)
    res.status(500).json({ error: 'Failed to create payment intent' })
  }
}

// Confirm payment (webhook or manual confirmation)
export const confirmPayment = async (req, res) => {
  try {
    const { transactionId, paymentData } = req.body

    // Find payment
    const payment = await prisma.payment.findUnique({
      where: { transactionId }
    })

    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' })
    }

    if (payment.status === 'COMPLETED') {
      return res.status(400).json({ error: 'Payment already confirmed' })
    }

    // Update payment status
    const updatedPayment = await prisma.payment.update({
      where: { transactionId },
      data: {
        status: 'COMPLETED',
        metadata: {
          ...payment.metadata,
          confirmedAt: new Date().toISOString(),
          paymentData
        }
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            paymentStatus: true
          }
        }
      }
    })

    // Update user payment status if this is a membership fee
    if (updatedPayment.metadata?.type === 'membership_fee') {
      await prisma.user.update({
        where: { id: payment.userId },
        data: {
          paymentStatus: 'PAID',
          membershipFee: payment.amount,
          membershipDate: new Date()
        }
      })
    }

    res.json({
      success: true,
      payment: updatedPayment
    })
  } catch (error) {
    console.error('Confirm payment error:', error)
    res.status(500).json({ error: 'Failed to confirm payment' })
  }
}

// Get payment status
export const getPaymentStatus = async (req, res) => {
  try {
    const { transactionId } = req.params
    const userId = req.user.id

    const payment = await prisma.payment.findUnique({
      where: { transactionId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    })

    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' })
    }

    // Check if user owns this payment
    if (payment.userId !== userId && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied' })
    }

    res.json({
      success: true,
      payment
    })
  } catch (error) {
    console.error('Get payment status error:', error)
    res.status(500).json({ error: 'Failed to get payment status' })
  }
}

// Get user payments
export const getUserPayments = async (req, res) => {
  try {
    const userId = req.user.id

    const payments = await prisma.payment.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        amount: true,
        currency: true,
        method: true,
        status: true,
        transactionId: true,
        createdAt: true,
        updatedAt: true
      }
    })

    res.json({
      success: true,
      payments
    })
  } catch (error) {
    console.error('Get user payments error:', error)
    res.status(500).json({ error: 'Failed to get user payments' })
  }
}

