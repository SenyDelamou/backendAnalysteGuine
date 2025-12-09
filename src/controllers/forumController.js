import prisma from '../config/database.js'
import { awardBadge, BADGES } from '../utils/badges.js'

export const getTopics = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 12, sort = 'newest' } = req.query

    const where = {}
    if (category && category !== 'all') {
      where.category = category
    }
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } }
      ]
    }

    const orderBy = {}
    switch (sort) {
      case 'newest':
        orderBy.createdAt = 'desc'
        break
      case 'oldest':
        orderBy.createdAt = 'asc'
        break
      case 'popular':
        orderBy.views = 'desc'
        break
      default:
        orderBy.createdAt = 'desc'
    }

    const [topics, total] = await Promise.all([
      prisma.topic.findMany({
        where,
        skip: (parseInt(page) - 1) * parseInt(limit),
        take: parseInt(limit),
        orderBy,
        include: {
          author: {
            select: {
              id: true,
              name: true,
              avatar: true
            }
          },
          replies: {
            take: 1,
            orderBy: { createdAt: 'desc' },
            include: {
              author: {
                select: {
                  id: true,
                  name: true,
                  avatar: true
                }
              }
            }
          },
          _count: {
            select: { replies: true }
          }
        }
      }),
      prisma.topic.count({ where })
    ])

    res.json({
      topics: topics.map(topic => ({
        ...topic,
        repliesCount: topic._count.replies
      })),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    })
  } catch (error) {
    console.error('Get topics error:', error)
    res.status(500).json({ error: 'Failed to fetch topics' })
  }
}

export const getTopic = async (req, res) => {
  try {
    const { id } = req.params

    const topic = await prisma.topic.findUnique({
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
        replies: {
          include: {
            author: {
              select: {
                id: true,
                name: true,
                avatar: true
              }
            }
          },
          orderBy: { createdAt: 'asc' }
        }
      }
    })

    if (!topic) {
      return res.status(404).json({ error: 'Topic not found' })
    }

    // Increment views
    await prisma.topic.update({
      where: { id },
      data: { views: { increment: 1 } }
    })

    res.json({ topic })
  } catch (error) {
    console.error('Get topic error:', error)
    res.status(500).json({ error: 'Failed to fetch topic' })
  }
}

export const createTopic = async (req, res) => {
  try {
    const { title, content, category, isSpecialGuest, specialGuests, tags } = req.body

    const topic = await prisma.topic.create({
      data: {
        title,
        content,
        category,
        isSpecialGuest: isSpecialGuest || false,
        specialGuests: specialGuests ? JSON.parse(JSON.stringify(specialGuests)) : null,
        tags: Array.isArray(tags) ? tags : tags?.split(',').map(t => t.trim()).filter(Boolean) || [],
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
    await awardBadge(req.user.id, BADGES.FIRST_TOPIC)

    res.status(201).json({ message: 'Topic created successfully', topic })
  } catch (error) {
    console.error('Create topic error:', error)
    res.status(500).json({ error: 'Failed to create topic' })
  }
}

export const updateTopic = async (req, res) => {
  try {
    const { id } = req.params
    const { title, content, category, status } = req.body

    const topic = await prisma.topic.findUnique({
      where: { id }
    })

    if (!topic) {
      return res.status(404).json({ error: 'Topic not found' })
    }

    if (topic.authorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Not authorized' })
    }

    const updated = await prisma.topic.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(content && { content }),
        ...(category && { category }),
        ...(status && { status })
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

    res.json({ message: 'Topic updated successfully', topic: updated })
  } catch (error) {
    console.error('Update topic error:', error)
    res.status(500).json({ error: 'Failed to update topic' })
  }
}

export const deleteTopic = async (req, res) => {
  try {
    const { id } = req.params

    const topic = await prisma.topic.findUnique({
      where: { id }
    })

    if (!topic) {
      return res.status(404).json({ error: 'Topic not found' })
    }

    if (topic.authorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Not authorized' })
    }

    await prisma.topic.delete({
      where: { id }
    })

    res.json({ message: 'Topic deleted successfully' })
  } catch (error) {
    console.error('Delete topic error:', error)
    res.status(500).json({ error: 'Failed to delete topic' })
  }
}

export const createReply = async (req, res) => {
  try {
    const { topicId } = req.params
    const { content } = req.body

    const reply = await prisma.reply.create({
      data: {
        content,
        authorId: req.user.id,
        topicId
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
    await awardBadge(req.user.id, BADGES.FIRST_REPLY)

    res.status(201).json({ message: 'Reply created successfully', reply })
  } catch (error) {
    console.error('Create reply error:', error)
    res.status(500).json({ error: 'Failed to create reply' })
  }
}

export const updateReply = async (req, res) => {
  try {
    const { id } = req.params
    const { content } = req.body

    const reply = await prisma.reply.findUnique({
      where: { id }
    })

    if (!reply) {
      return res.status(404).json({ error: 'Reply not found' })
    }

    if (reply.authorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Not authorized' })
    }

    const updated = await prisma.reply.update({
      where: { id },
      data: { content },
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

    res.json({ message: 'Reply updated successfully', reply: updated })
  } catch (error) {
    console.error('Update reply error:', error)
    res.status(500).json({ error: 'Failed to update reply' })
  }
}

export const deleteReply = async (req, res) => {
  try {
    const { id } = req.params

    const reply = await prisma.reply.findUnique({
      where: { id }
    })

    if (!reply) {
      return res.status(404).json({ error: 'Reply not found' })
    }

    if (reply.authorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Not authorized' })
    }

    await prisma.reply.delete({
      where: { id }
    })

    res.json({ message: 'Reply deleted successfully' })
  } catch (error) {
    console.error('Delete reply error:', error)
    res.status(500).json({ error: 'Failed to delete reply' })
  }
}

