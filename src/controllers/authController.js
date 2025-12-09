import bcrypt from 'bcryptjs'
import prisma from '../config/database.js'
import { generateToken } from '../utils/jwt.js'
import { awardBadge, BADGES } from '../utils/badges.js'
import { logger } from '../utils/logger.js'
import { asyncHandler, ValidationError, ConflictError, AuthenticationError } from '../utils/errorHandler.js'

// Register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, expertiseLevel, questionnaireAnswers } = req.body

  // Check if user exists
  const existingUser = await prisma.user.findUnique({
    where: { email: email.toLowerCase() }
  })

  if (existingUser) {
    throw new ConflictError('Email déjà enregistré')
  }

  // Hash password with higher salt rounds for better security
  const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12
  const hashedPassword = await bcrypt.hash(password, saltRounds)

  // Check if admin email
  const isAdminEmail = email.toLowerCase().includes('admin') || email === 'admin@dataanalysts.gn'

  // Create user
  const user = await prisma.user.create({
    data: {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: isAdminEmail ? 'ADMIN' : 'USER',
      expertiseLevel: expertiseLevel || 'Débutant',
      questionnaireAnswers: questionnaireAnswers || null
    },
    select: {
      id: true,
      name: true,
      email: true,
      avatar: true,
      role: true,
      expertiseLevel: true,
      joinedAt: true
    }
  })

  // Award first badge
  try {
    await awardBadge(user.id, BADGES.FIRST_RESOURCE_VIEW)
  } catch (badgeError) {
    logger.warn('Failed to award badge on registration', { userId: user.id, error: badgeError })
  }

  const token = generateToken(user.id, user.role)

  logger.info('User registered successfully', { userId: user.id, email: user.email })

  res.status(201).json({
    message: 'Utilisateur créé avec succès',
    user,
    token
  })
})

// Login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body

  // Find user
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() }
  })

  if (!user) {
    logger.warn('Login attempt with invalid email', { email: email.toLowerCase() })
    throw new AuthenticationError('Identifiants invalides')
  }

  // Check password
  if (!user.password) {
    throw new AuthenticationError('Veuillez utiliser la connexion Google')
  }

  const isValidPassword = await bcrypt.compare(password, user.password)

  if (!isValidPassword) {
    logger.warn('Login attempt with invalid password', { userId: user.id, email: user.email })
    throw new AuthenticationError('Identifiants invalides')
  }

  const token = generateToken(user.id, user.role)

  logger.info('User logged in successfully', { userId: user.id, email: user.email })

  res.json({
    message: 'Connexion réussie',
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      role: user.role,
      expertiseLevel: user.expertiseLevel
    },
    token
  })
})

// Get current user
export const getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        backgroundImage: true,
        bio: true,
        role: true,
        expertiseLevel: true,
        joinedAt: true,
        badges: {
          include: {
            badge: true
          }
        }
      }
    })

    res.json({ user })
  } catch (error) {
    console.error('Get me error:', error)
    res.status(500).json({ error: 'Failed to get user' })
  }
}

// Update profile
export const updateProfile = async (req, res) => {
  try {
    const { name, bio, expertiseLevel, avatar, backgroundImage } = req.body

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(name && { name }),
        ...(bio !== undefined && { bio }),
        ...(expertiseLevel && { expertiseLevel }),
        ...(avatar && { avatar }),
        ...(backgroundImage && { backgroundImage })
      },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        backgroundImage: true,
        bio: true,
        role: true,
        expertiseLevel: true
      }
    })

    res.json({ message: 'Profile updated successfully', user })
  } catch (error) {
    console.error('Update profile error:', error)
    res.status(500).json({ error: 'Failed to update profile' })
  }
}

// Change password
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body

    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    })

    if (!user.password) {
      return res.status(400).json({ error: 'No password set. Please use Google login.' })
    }

    const isValidPassword = await bcrypt.compare(currentPassword, user.password)

    if (!isValidPassword) {
      return res.status(401).json({ error: 'Current password is incorrect' })
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10)

    await prisma.user.update({
      where: { id: req.user.id },
      data: { password: hashedPassword }
    })

    res.json({ message: 'Password changed successfully' })
  } catch (error) {
    console.error('Change password error:', error)
    res.status(500).json({ error: 'Failed to change password' })
  }
}

