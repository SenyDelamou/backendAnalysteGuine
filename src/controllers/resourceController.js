import prisma from '../config/database.js'
import { awardBadge, BADGES } from '../utils/badges.js'
import { asyncHandler, NotFoundError, AuthorizationError, ValidationError } from '../utils/errorHandler.js'
import { logger } from '../utils/logger.js'
import { sendSuccess, sendPaginated } from '../utils/response.js'

// Get all resources
export const getResources = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 12, sort = 'newest' } = req.query

    const skip = (parseInt(page) - 1) * parseInt(limit)
    const take = parseInt(limit)

    const where = {}
    if (category && category !== 'all') {
      where.category = category
    }
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
        { excerpt: { contains: search, mode: 'insensitive' } }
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
      case 'likes':
        orderBy.likes = 'desc'
        break
      default:
        orderBy.createdAt = 'desc'
    }

    const [resources, total] = await Promise.all([
      prisma.resource.findMany({
        where,
        skip,
        take,
        orderBy,
        include: {
          author: {
            select: {
              id: true,
              name: true,
              avatar: true
            }
          }
        }
      }),
      prisma.resource.count({ where })
    ])

    res.json({
      resources,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    })
  } catch (error) {
    console.error('Get resources error:', error)
    res.status(500).json({ error: 'Failed to fetch resources' })
  }
}

// Get single resource
export const getResource = async (req, res) => {
  try {
    const { id } = req.params

    const resource = await prisma.resource.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatar: true,
            expertiseLevel: true
          }
        }
      }
    })

    if (!resource) {
      return res.status(404).json({ error: 'Resource not found' })
    }

    // Increment views
    await prisma.resource.update({
      where: { id },
      data: { views: { increment: 1 } }
    })

    // Track view if user is authenticated
    if (req.user) {
      await prisma.resourceView.create({
        data: {
          userId: req.user.id,
          resourceId: id
        }
      })

      // Award badge for first resource view
      await awardBadge(req.user.id, BADGES.FIRST_RESOURCE_VIEW)
    }

    res.json({ resource })
  } catch (error) {
    console.error('Get resource error:', error)
    res.status(500).json({ error: 'Failed to fetch resource' })
  }
}

// Create resource
export const createResource = async (req, res) => {
  try {
    const {
      title,
      content,
      excerpt,
      category,
      downloadLink,
      imageUrl,
      format,
      fileSize,
      tags,
      difficulty,
      language,
      // Dataset specific
      rowCount,
      columnCount,
      period,
      source,
      // Tutoriel specific
      duration,
      prerequisites,
      // Code specific
      technology,
      repository,
      // Template specific
      tool,
      version
    } = req.body

    const resource = await prisma.resource.create({
      data: {
        title,
        content,
        excerpt,
        category,
        downloadLink,
        imageUrl,
        format,
        fileSize,
        tags: Array.isArray(tags) ? tags : tags?.split(',').map(t => t.trim()).filter(Boolean) || [],
        difficulty,
        language,
        rowCount: rowCount ? parseInt(rowCount) : null,
        columnCount: columnCount ? parseInt(columnCount) : null,
        period,
        source,
        duration,
        prerequisites,
        technology,
        repository,
        tool,
        version,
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
    await awardBadge(req.user.id, BADGES.FIRST_RESOURCE_SHARE)

    res.status(201).json({ message: 'Resource created successfully', resource })
  } catch (error) {
    console.error('Create resource error:', error)
    res.status(500).json({ error: 'Failed to create resource' })
  }
}

// Update resource
export const updateResource = async (req, res) => {
  try {
    const { id } = req.params
    const updateData = req.body

    // Check if user owns the resource or is admin
    const resource = await prisma.resource.findUnique({
      where: { id }
    })

    if (!resource) {
      return res.status(404).json({ error: 'Resource not found' })
    }

    if (resource.authorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Not authorized' })
    }

    // Handle tags array
    if (updateData.tags && typeof updateData.tags === 'string') {
      updateData.tags = updateData.tags.split(',').map(t => t.trim()).filter(Boolean)
    }

    const updated = await prisma.resource.update({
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

    res.json({ message: 'Resource updated successfully', resource: updated })
  } catch (error) {
    console.error('Update resource error:', error)
    res.status(500).json({ error: 'Failed to update resource' })
  }
}

// Delete resource
export const deleteResource = async (req, res) => {
  try {
    const { id } = req.params

    const resource = await prisma.resource.findUnique({
      where: { id }
    })

    if (!resource) {
      return res.status(404).json({ error: 'Resource not found' })
    }

    if (resource.authorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Not authorized' })
    }

    await prisma.resource.delete({
      where: { id }
    })

    res.json({ message: 'Resource deleted successfully' })
  } catch (error) {
    console.error('Delete resource error:', error)
    res.status(500).json({ error: 'Failed to delete resource' })
  }
}

// Like resource
export const likeResource = async (req, res) => {
  try {
    const { id } = req.params

    const resource = await prisma.resource.update({
      where: { id },
      data: { likes: { increment: 1 } }
    })

    res.json({ message: 'Resource liked', resource })
  } catch (error) {
    console.error('Like resource error:', error)
    res.status(500).json({ error: 'Failed to like resource' })
  }
}

