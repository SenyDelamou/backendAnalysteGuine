import prisma from '../config/database.js'
import { awardBadge, BADGES } from '../utils/badges.js'

export const getProjects = async (req, res) => {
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

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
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
            select: { members: true }
          }
        }
      }),
      prisma.project.count({ where })
    ])

    res.json({
      projects: projects.map(project => ({
        ...project,
        membersCount: project._count.members
      })),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    })
  } catch (error) {
    console.error('Get projects error:', error)
    res.status(500).json({ error: 'Failed to fetch projects' })
  }
}

export const getProject = async (req, res) => {
  try {
    const { id } = req.params

    const project = await prisma.project.findUnique({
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
        members: {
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
          orderBy: [
            { role: 'asc' },
            { joinedAt: 'asc' }
          ]
        },
        _count: {
          select: { members: true }
        }
      }
    })

    if (!project) {
      return res.status(404).json({ error: 'Project not found' })
    }

    res.json({
      project: {
        ...project,
        membersCount: project._count.members
      }
    })
  } catch (error) {
    console.error('Get project error:', error)
    res.status(500).json({ error: 'Failed to fetch project' })
  }
}

export const createProject = async (req, res) => {
  try {
    const { title, description, status, maxMembers, skills } = req.body

    const project = await prisma.project.create({
      data: {
        title,
        description,
        status: status || 'RECRUITMENT',
        maxMembers: maxMembers || 5,
        skills: Array.isArray(skills) ? skills : skills?.split(',').map(s => s.trim()).filter(Boolean) || [],
        authorId: req.user.id,
        members: {
          create: {
            userId: req.user.id,
            role: 'OWNER'
          }
        }
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatar: true
              }
            }
          }
        }
      }
    })

    // Award badge
    await awardBadge(req.user.id, BADGES.FIRST_PROJECT)

    // Create notification for all users
    const users = await prisma.user.findMany({
      where: { id: { not: req.user.id } },
      select: { id: true }
    })

    await prisma.notification.createMany({
      data: users.map(user => ({
        userId: user.id,
        type: 'project_created',
        title: 'Nouveau projet',
        message: `${req.user.name} a créé un nouveau projet : ${title}`
      }))
    })

    res.status(201).json({ message: 'Project created successfully', project })
  } catch (error) {
    console.error('Create project error:', error)
    res.status(500).json({ error: 'Failed to create project' })
  }
}

export const updateProject = async (req, res) => {
  try {
    const { id } = req.params
    const updateData = req.body

    if (updateData.skills && typeof updateData.skills === 'string') {
      updateData.skills = updateData.skills.split(',').map(s => s.trim()).filter(Boolean)
    }

    const project = await prisma.project.update({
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

    res.json({ message: 'Project updated successfully', project })
  } catch (error) {
    console.error('Update project error:', error)
    res.status(500).json({ error: 'Failed to update project' })
  }
}

export const deleteProject = async (req, res) => {
  try {
    const { id } = req.params

    await prisma.project.delete({
      where: { id }
    })

    res.json({ message: 'Project deleted successfully' })
  } catch (error) {
    console.error('Delete project error:', error)
    res.status(500).json({ error: 'Failed to delete project' })
  }
}

