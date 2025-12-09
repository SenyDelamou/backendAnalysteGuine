import prisma from '../config/database.js'
import { sendCoachingRequestEmail, sendCoachingAcceptedEmail } from '../utils/email.js'

export const getMentors = async (req, res) => {
  try {
    // Get users with expertise level "Avancé" or "Expert"
    const mentors = await prisma.user.findMany({
      where: {
        expertiseLevel: {
          in: ['Avancé', 'Expert']
        }
      },
      select: {
        id: true,
        name: true,
        avatar: true,
        bio: true,
        expertiseLevel: true,
        joinedAt: true,
        _count: {
          select: {
            resources: true,
            topics: true,
            replies: true
          }
        }
      }
    })

    // Calculate experience and stats
    const mentorsWithStats = mentors.map(mentor => {
      const joinDate = new Date(mentor.joinedAt)
      const now = new Date()
      const diffInYears = Math.floor((now - joinDate) / (1000 * 60 * 60 * 24 * 365))
      const experience = diffInYears > 0 ? `${diffInYears} an${diffInYears > 1 ? 's' : ''}` : '< 1 an'

      const students = mentor._count.resources + mentor._count.topics + mentor._count.replies

      return {
        ...mentor,
        experience,
        students,
        rating: (Math.random() * (5 - 4.5) + 4.5).toFixed(1), // Simulated rating
        availability: 'Disponible'
      }
    })

    res.json({ mentors: mentorsWithStats })
  } catch (error) {
    console.error('Get mentors error:', error)
    res.status(500).json({ error: 'Failed to fetch mentors' })
  }
}

export const getCoachingRequests = async (req, res) => {
  try {
    const requests = await prisma.coachingRequest.findMany({
      where: {
        OR: [
          { studentId: req.user.id },
          { mentorId: req.user.id }
        ]
      },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            avatar: true,
            expertiseLevel: true
          }
        },
        mentor: {
          select: {
            id: true,
            name: true,
            avatar: true,
            expertiseLevel: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    res.json({ requests })
  } catch (error) {
    console.error('Get coaching requests error:', error)
    res.status(500).json({ error: 'Failed to fetch coaching requests' })
  }
}

export const createCoachingRequest = async (req, res) => {
  try {
    const { mentorId, message } = req.body

    // Check if mentor exists and is eligible
    const mentor = await prisma.user.findUnique({
      where: { id: mentorId }
    })

    if (!mentor) {
      return res.status(404).json({ error: 'Mentor not found' })
    }

    if (mentor.expertiseLevel !== 'Avancé' && mentor.expertiseLevel !== 'Expert') {
      return res.status(400).json({ error: 'User is not eligible to be a mentor' })
    }

    // Check if request already exists
    const existing = await prisma.coachingRequest.findFirst({
      where: {
        studentId: req.user.id,
        mentorId,
        status: 'PENDING'
      }
    })

    if (existing) {
      return res.status(400).json({ error: 'Request already exists' })
    }

    const request = await prisma.coachingRequest.create({
      data: {
        studentId: req.user.id,
        mentorId,
        message
      },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            avatar: true,
            email: true
          }
        },
        mentor: {
          select: {
            id: true,
            name: true,
            avatar: true,
            email: true
          }
        }
      }
    })

    // Send email notification to mentor
    if (request.mentor.email) {
      try {
        await sendCoachingRequestEmail(
          request.mentor.email,
          request.mentor.name,
          request.student.name,
          {
            message: message || '',
            objectives: req.body.objectives || '',
            preferredTime: req.body.preferredTime || '',
            duration: req.body.duration || ''
          }
        )
      } catch (error) {
        console.error('Failed to send email notification:', error)
        // Don't fail the request creation if email fails
      }
    }

    res.status(201).json({ message: 'Coaching request created', request })
  } catch (error) {
    console.error('Create coaching request error:', error)
    res.status(500).json({ error: 'Failed to create coaching request' })
  }
}

export const updateCoachingRequest = async (req, res) => {
  try {
    const { id } = req.params
    const { status } = req.body

    const request = await prisma.coachingRequest.findUnique({
      where: { id }
    })

    if (!request) {
      return res.status(404).json({ error: 'Request not found' })
    }

    // Only mentor can update status
    if (request.mentorId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' })
    }

    const updated = await prisma.coachingRequest.update({
      where: { id },
      data: { status },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            avatar: true,
            email: true
          }
        },
        mentor: {
          select: {
            id: true,
            name: true,
            avatar: true,
            email: true
          }
        }
      }
    })

    // Send email notification when request is accepted
    if (status === 'ACCEPTED' && updated.student.email) {
      try {
        await sendCoachingAcceptedEmail(
          updated.student.email,
          updated.student.name,
          updated.mentor.name
        )
      } catch (error) {
        console.error('Failed to send acceptance email:', error)
        // Don't fail the update if email fails
      }
    }

    res.json({ message: 'Request updated', request: updated })
  } catch (error) {
    console.error('Update coaching request error:', error)
    res.status(500).json({ error: 'Failed to update request' })
  }
}

