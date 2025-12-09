import prisma from '../config/database.js'
import { awardBadge, BADGES } from '../utils/badges.js'

export const getChallenges = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 12 } = req.query

    const where = {}
    if (status && status !== 'all') {
      where.status = status
    }
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ]
    }

    const [challenges, total] = await Promise.all([
      prisma.challenge.findMany({
        where,
        skip: (parseInt(page) - 1) * parseInt(limit),
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              avatar: true
            }
          },
          _count: {
            select: { participants: true }
          }
        }
      }),
      prisma.challenge.count({ where })
    ])

    res.json({
      challenges: challenges.map(challenge => ({
        ...challenge,
        participantsCount: challenge._count.participants
      })),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    })
  } catch (error) {
    console.error('Get challenges error:', error)
    res.status(500).json({ error: 'Failed to fetch challenges' })
  }
}

export const getChallenge = async (req, res) => {
  try {
    const { id } = req.params

    const challenge = await prisma.challenge.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatar: true,
            expertiseLevel: true
          }
        },
        participants: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatar: true,
                expertiseLevel: true
              }
            }
          },
          orderBy: { joinedAt: 'asc' }
        },
        _count: {
          select: { participants: true }
        }
      }
    })

    if (!challenge) {
      return res.status(404).json({ error: 'Challenge not found' })
    }

    res.json({
      challenge: {
        ...challenge,
        participantsCount: challenge._count.participants
      }
    })
  } catch (error) {
    console.error('Get challenge error:', error)
    res.status(500).json({ error: 'Failed to fetch challenge' })
  }
}

export const createChallenge = async (req, res) => {
  try {
    const { title, description, status, difficulty, tags, deadline, prize } = req.body

    const challenge = await prisma.challenge.create({
      data: {
        title,
        description,
        status: status || 'OPEN',
        difficulty,
        prize: prize || null,
        tags: Array.isArray(tags) ? tags : tags?.split(',').map(t => t.trim()).filter(Boolean) || [],
        deadline: deadline ? new Date(deadline) : null,
        authorId: req.user.id
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      }
    })

    // Award badge
    await awardBadge(req.user.id, BADGES.FIRST_CHALLENGE)

    // Create notification for all users
    const users = await prisma.user.findMany({
      where: { id: { not: req.user.id } },
      select: { id: true }
    })

    await prisma.notification.createMany({
      data: users.map(user => ({
        userId: user.id,
        type: 'challenge_created',
        title: 'Nouveau défi',
        message: `${req.user.name} a lancé un nouveau défi : ${title}`
      }))
    })

    res.status(201).json({ message: 'Challenge created successfully', challenge })
  } catch (error) {
    console.error('Create challenge error:', error)
    res.status(500).json({ error: 'Failed to create challenge' })
  }
}

export const updateChallenge = async (req, res) => {
  try {
    const { id } = req.params
    const updateData = req.body

    if (updateData.tags && typeof updateData.tags === 'string') {
      updateData.tags = updateData.tags.split(',').map(t => t.trim()).filter(Boolean)
    }
    if (updateData.deadline) {
      updateData.deadline = new Date(updateData.deadline)
    }

    const challenge = await prisma.challenge.update({
      where: { id },
      data: updateData,
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      }
    })

    res.json({ message: 'Challenge updated successfully', challenge })
  } catch (error) {
    console.error('Update challenge error:', error)
    res.status(500).json({ error: 'Failed to update challenge' })
  }
}

export const deleteChallenge = async (req, res) => {
  try {
    const { id } = req.params

    await prisma.challenge.delete({
      where: { id }
    })

    res.json({ message: 'Challenge deleted successfully' })
  } catch (error) {
    console.error('Delete challenge error:', error)
    res.status(500).json({ error: 'Failed to delete challenge' })
  }
}

