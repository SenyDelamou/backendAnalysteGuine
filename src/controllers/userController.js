import prisma from '../config/database.js'
import bcrypt from 'bcryptjs'
import { asyncHandler, NotFoundError, ConflictError, AuthorizationError, ValidationError } from '../utils/errorHandler.js'
import { logger } from '../utils/logger.js'
import { sendSuccess, sendPaginated } from '../utils/response.js'

// Get all users (with admin-only fields if admin)
export const getUsers = asyncHandler(async (req, res) => {
  const { search, expertiseLevel, role, page = 1, limit = 20 } = req.query
  const isAdmin = req.user?.role === 'ADMIN'

  const where = {}
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } }
    ]
  }
  if (expertiseLevel) {
    where.expertiseLevel = expertiseLevel
  }
  if (role && isAdmin) {
    where.role = role
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip: (parseInt(page) - 1) * parseInt(limit),
      take: parseInt(limit),
      orderBy: { joinedAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        bio: true,
        role: isAdmin ? true : undefined,
        expertiseLevel: true,
        joinedAt: true,
        ...(isAdmin && {
          email: true,
          createdAt: true,
          updatedAt: true
        }),
        _count: {
          select: {
            resources: true,
            topics: true,
            replies: true
          }
        }
      }
    }),
    prisma.user.count({ where })
  ])

  sendPaginated(res, users.map(user => ({
    ...user,
    stats: {
      resources: user._count.resources,
      topics: user._count.topics,
      replies: user._count.replies,
      total: user._count.resources + user._count.topics + user._count.replies
    }
  })), {
    page: parseInt(page),
    limit: parseInt(limit),
    total
  })
})

export const getUser = asyncHandler(async (req, res) => {
  const { id } = req.params
  const isAdmin = req.user?.role === 'ADMIN'

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      avatar: true,
      backgroundImage: true,
      bio: true,
      role: isAdmin ? true : undefined,
      expertiseLevel: true,
      joinedAt: true,
      ...(isAdmin && {
        createdAt: true,
        updatedAt: true,
        questionnaireAnswers: true
      }),
      badges: {
        include: {
          badge: true
        }
      },
      _count: {
        select: {
          resources: true,
          projects: true,
          challenges: true,
          topics: true,
          replies: true
        }
      }
    }
  })

  if (!user) {
    throw new NotFoundError('Utilisateur')
  }

  sendSuccess(res, {
    ...user,
    stats: {
      resources: user._count.resources,
      projects: user._count.projects,
      challenges: user._count.challenges,
      topics: user._count.topics,
      replies: user._count.replies
    }
  })
})

export const getUserStats = asyncHandler(async (req, res) => {
  const { id } = req.params

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      _count: {
        select: {
          resources: true,
          projects: true,
          challenges: true,
          topics: true,
          replies: true,
          favorites: true,
          badges: true
        }
      }
    }
  })

  if (!user) {
    throw new NotFoundError('Utilisateur')
  }

  sendSuccess(res, { stats: user._count })
})

// Create user by admin
export const createUserByAdmin = asyncHandler(async (req, res) => {
  const { name, email, password, role, expertiseLevel, bio, avatar, backgroundImage, questionnaireAnswers } = req.body

  // Validation
  if (!name || !email) {
    throw new ValidationError('Le nom et l\'email sont requis')
  }

  if (!password || password.length < 8) {
    throw new ValidationError('Le mot de passe doit contenir au moins 8 caractères')
  }

  // Check if user exists
  const existingUser = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() }
  })

  if (existingUser) {
    throw new ConflictError('Cet email est déjà utilisé')
  }

  // Hash password
  const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12
  const hashedPassword = await bcrypt.hash(password, saltRounds)

  // Validate role
  const validRoles = ['USER', 'ADMIN']
  const userRole = role && validRoles.includes(role.toUpperCase()) 
    ? role.toUpperCase() 
    : 'USER'

  // Create user
  const user = await prisma.user.create({
    data: {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: userRole,
      expertiseLevel: expertiseLevel || 'Débutant',
      bio: bio?.trim() || null,
      avatar: avatar || null,
      backgroundImage: backgroundImage || null,
      questionnaireAnswers: questionnaireAnswers || null
    },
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
      createdAt: true
    }
  })

  logger.info('User created by admin', { 
    adminId: req.user.id, 
    createdUserId: user.id, 
    email: user.email 
  })

  sendSuccess(res, user, 'Utilisateur créé avec succès', 201)
})

// Update user (by user or admin)
export const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params
  const isAdmin = req.user.role === 'ADMIN'
  const isOwnProfile = req.user.id === id

  // Authorization check
  if (!isOwnProfile && !isAdmin) {
    throw new AuthorizationError('Vous n\'êtes pas autorisé à modifier cet utilisateur')
  }

  // Check if user exists
  const existingUser = await prisma.user.findUnique({
    where: { id }
  })

  if (!existingUser) {
    throw new NotFoundError('Utilisateur')
  }

  const { 
    name, 
    email, 
    password, 
    bio, 
    expertiseLevel, 
    role, 
    avatar, 
    backgroundImage,
    questionnaireAnswers 
  } = req.body

  const updateData = {}

  // Fields that can be updated by user or admin
  if (name) updateData.name = name.trim()
  if (bio !== undefined) updateData.bio = bio?.trim() || null
  if (expertiseLevel) updateData.expertiseLevel = expertiseLevel
  if (avatar !== undefined) updateData.avatar = avatar || null
  if (backgroundImage !== undefined) updateData.backgroundImage = backgroundImage || null

  // Admin-only fields
  if (isAdmin) {
    if (email && email !== existingUser.email) {
      // Check if new email is already taken
      const emailExists = await prisma.user.findUnique({
        where: { email: email.toLowerCase().trim() }
      })
      if (emailExists) {
        throw new ConflictError('Cet email est déjà utilisé')
      }
      updateData.email = email.toLowerCase().trim()
    }

    if (role) {
      const validRoles = ['USER', 'ADMIN']
      if (validRoles.includes(role.toUpperCase())) {
        updateData.role = role.toUpperCase()
      }
    }

    if (questionnaireAnswers !== undefined) {
      updateData.questionnaireAnswers = questionnaireAnswers
    }
  }

  // Password update (admin can set password, user can change their own)
  if (password) {
    if (!isAdmin && !isOwnProfile) {
      throw new AuthorizationError('Vous ne pouvez pas modifier le mot de passe de cet utilisateur')
    }
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12
    updateData.password = await bcrypt.hash(password, saltRounds)
  }

  const user = await prisma.user.update({
    where: { id },
    data: updateData,
    select: {
      id: true,
      name: true,
      email: true,
      avatar: true,
      backgroundImage: true,
      bio: true,
      role: isAdmin ? true : undefined,
      expertiseLevel: true,
      joinedAt: true,
      ...(isAdmin && {
        createdAt: true,
        updatedAt: true
      })
    }
  })

  logger.info('User updated', { 
    updatedBy: req.user.id, 
    updatedUserId: id, 
    isAdmin 
  })

  sendSuccess(res, user, 'Utilisateur modifié avec succès')
})

// Delete user (admin only)
export const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params

  // Prevent admin from deleting themselves
  if (req.user.id === id) {
    throw new ValidationError('Vous ne pouvez pas supprimer votre propre compte')
  }

  // Check if user exists
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, role: true }
  })

  if (!user) {
    throw new NotFoundError('Utilisateur')
  }

  // Prevent deleting other admins (optional security measure)
  if (user.role === 'ADMIN') {
    throw new AuthorizationError('Vous ne pouvez pas supprimer un autre administrateur')
  }

  await prisma.user.delete({
    where: { id }
  })

  logger.info('User deleted by admin', { 
    adminId: req.user.id, 
    deletedUserId: id, 
    deletedUserEmail: user.email 
  })

  sendSuccess(res, null, 'Utilisateur supprimé avec succès')
})

