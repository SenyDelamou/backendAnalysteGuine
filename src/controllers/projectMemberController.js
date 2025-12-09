import prisma from '../config/database.js'

// Get project members
export const getProjectMembers = async (req, res) => {
  try {
    const { projectId } = req.params

    const project = await prisma.project.findUnique({
      where: { id: projectId },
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

    if (!project) {
      return res.status(404).json({ error: 'Project not found' })
    }

    // Get members from ProjectMember table
    const members = await prisma.projectMember.findMany({
      where: { projectId },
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
        { role: 'asc' }, // Owner first
        { joinedAt: 'asc' }
      ]
    })

    res.json({
      project: {
        ...project,
        membersCount: members.length
      },
      members
    })
  } catch (error) {
    console.error('Get project members error:', error)
    res.status(500).json({ error: 'Failed to fetch project members' })
  }
}

// Join project
export const joinProject = async (req, res) => {
  try {
    const { projectId } = req.params
    const userId = req.user.id

    const project = await prisma.project.findUnique({
      where: { id: projectId }
    })

    if (!project) {
      return res.status(404).json({ error: 'Project not found' })
    }

    // Check if project is full
    const memberCount = await prisma.projectMember.count({
      where: { projectId }
    })

    if (memberCount >= project.maxMembers) {
      return res.status(400).json({ error: 'Project is full' })
    }

    // Check if user is already a member
    const existingMember = await prisma.projectMember.findUnique({
      where: {
        projectId_userId: {
          projectId,
          userId
        }
      }
    })

    if (existingMember) {
      return res.status(400).json({ error: 'You are already a member of this project' })
    }

    // Check if user is the owner
    if (project.authorId === userId) {
      return res.status(400).json({ error: 'You are the owner of this project' })
    }

    // Add user as member
    const member = await prisma.projectMember.create({
      data: {
        projectId,
        userId,
        role: 'MEMBER'
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      }
    })

    res.status(201).json({
      message: 'Successfully joined project',
      member
    })
  } catch (error) {
    console.error('Join project error:', error)
    res.status(500).json({ error: 'Failed to join project' })
  }
}

// Leave project
export const leaveProject = async (req, res) => {
  try {
    const { projectId } = req.params
    const userId = req.user.id

    const project = await prisma.project.findUnique({
      where: { id: projectId }
    })

    if (!project) {
      return res.status(404).json({ error: 'Project not found' })
    }

    // Check if user is the owner
    if (project.authorId === userId) {
      return res.status(400).json({ error: 'Project owner cannot leave the project' })
    }

    // Remove user from project
    await prisma.projectMember.delete({
      where: {
        projectId_userId: {
          projectId,
          userId
        }
      }
    })

    res.json({ message: 'Successfully left project' })
  } catch (error) {
    console.error('Leave project error:', error)
    res.status(500).json({ error: 'Failed to leave project' })
  }
}

// Update member role
export const updateMemberRole = async (req, res) => {
  try {
    const { projectId, memberId } = req.params
    const { role } = req.body
    const userId = req.user.id

    const project = await prisma.project.findUnique({
      where: { id: projectId }
    })

    if (!project) {
      return res.status(404).json({ error: 'Project not found' })
    }

    // Only owner can update roles
    if (project.authorId !== userId) {
      return res.status(403).json({ error: 'Only project owner can update member roles' })
    }

    // Update member role
    const member = await prisma.projectMember.update({
      where: {
        projectId_userId: {
          projectId,
          userId: memberId
        }
      },
      data: { role },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      }
    })

    res.json({
      message: 'Member role updated successfully',
      member
    })
  } catch (error) {
    console.error('Update member role error:', error)
    res.status(500).json({ error: 'Failed to update member role' })
  }
}

