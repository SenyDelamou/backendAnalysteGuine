import prisma from '../config/database.js'

// Get all donations (with optional filtering)
export const getDonations = async (req, res) => {
  try {
    const { page = 1, limit = 20, anonymous } = req.query
    const userId = req.user?.id

    const where = {}
    
    // If not admin, only show non-anonymous donations or user's own donations
    if (req.user?.role !== 'ADMIN') {
      where.OR = [
        { isAnonymous: false },
        ...(userId ? [{ userId }] : [])
      ]
    } else if (anonymous === 'true') {
      where.isAnonymous = true
    } else if (anonymous === 'false') {
      where.isAnonymous = false
    }

    const [donations, total] = await Promise.all([
      prisma.donation.findMany({
        where,
        skip: (parseInt(page) - 1) * parseInt(limit),
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          user: req.user?.role === 'ADMIN' ? {
            select: {
              id: true,
              name: true,
              email: true
            }
          } : false
        }
      }),
      prisma.donation.count({ where })
    ])

    res.json({
      donations,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    })
  } catch (error) {
    console.error('Get donations error:', error)
    res.status(500).json({ error: 'Failed to fetch donations' })
  }
}

// Get single donation
export const getDonation = async (req, res) => {
  try {
    const { id } = req.params
    const userId = req.user?.id

    const donation = await prisma.donation.findUnique({
      where: { id },
      include: {
        user: req.user?.role === 'ADMIN' ? {
          select: {
            id: true,
            name: true,
            email: true
          }
        } : false
      }
    })

    if (!donation) {
      return res.status(404).json({ error: 'Donation not found' })
    }

    // Check access rights
    if (donation.isAnonymous && donation.userId !== userId && req.user?.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied' })
    }

    res.json({ donation })
  } catch (error) {
    console.error('Get donation error:', error)
    res.status(500).json({ error: 'Failed to fetch donation' })
  }
}

// Create donation
export const createDonation = async (req, res) => {
  try {
    const { amount, currency = 'GNF', donorName, donorEmail, message, isAnonymous, transactionId } = req.body
    const userId = req.user?.id || null

    // Validate required fields
    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Amount must be greater than 0' })
    }

    if (!isAnonymous && (!donorName || !donorEmail)) {
      return res.status(400).json({ error: 'Donor name and email are required for non-anonymous donations' })
    }

    // Generate transaction ID if not provided
    const finalTransactionId = transactionId || `DON-${Date.now()}-${Math.random().toString(36).substring(2, 10).toUpperCase()}`

    const donation = await prisma.donation.create({
      data: {
        amount: parseFloat(amount),
        currency,
        donorName: isAnonymous ? 'Donateur anonyme' : donorName,
        donorEmail: isAnonymous ? null : donorEmail,
        message: message || null,
        isAnonymous: isAnonymous || false,
        transactionId: finalTransactionId,
        status: 'COMPLETED',
        userId
      },
      include: {
        user: userId ? {
          select: {
            id: true,
            name: true,
            email: true
          }
        } : false
      }
    })

    res.status(201).json({
      message: 'Donation created successfully',
      donation
    })
  } catch (error) {
    console.error('Create donation error:', error)
    res.status(500).json({ error: 'Failed to create donation' })
  }
}

// Get donation statistics
export const getDonationStats = async (req, res) => {
  try {
    const donations = await prisma.donation.findMany({
      where: {
        status: 'COMPLETED'
      },
      select: {
        amount: true,
        createdAt: true
      }
    })

    const total = donations.reduce((sum, d) => sum + d.amount, 0)
    const count = donations.length

    // Calculate this month's total
    const now = new Date()
    const thisMonth = donations
      .filter(d => {
        const donationDate = new Date(d.createdAt)
        return donationDate.getMonth() === now.getMonth() && 
               donationDate.getFullYear() === now.getFullYear()
      })
      .reduce((sum, d) => sum + d.amount, 0)

    res.json({
      total,
      count,
      thisMonth,
      average: count > 0 ? total / count : 0
    })
  } catch (error) {
    console.error('Get donation stats error:', error)
    res.status(500).json({ error: 'Failed to fetch donation statistics' })
  }
}

// Get recent donations
export const getRecentDonations = async (req, res) => {
  try {
    const { limit = 10 } = req.query
    const userId = req.user?.id

    const where = {
      status: 'COMPLETED'
    }

    // If not admin, only show non-anonymous donations or user's own donations
    if (req.user?.role !== 'ADMIN') {
      where.OR = [
        { isAnonymous: false },
        ...(userId ? [{ userId }] : [])
      ]
    }

    const donations = await prisma.donation.findMany({
      where,
      take: parseInt(limit),
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        amount: true,
        currency: true,
        donorName: true,
        message: true,
        createdAt: true,
        isAnonymous: true
      }
    })

    res.json({ donations })
  } catch (error) {
    console.error('Get recent donations error:', error)
    res.status(500).json({ error: 'Failed to fetch recent donations' })
  }
}

