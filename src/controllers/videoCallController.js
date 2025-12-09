import prisma from '../config/database.js'

// Start video call
export const startVideoCall = async (req, res) => {
  try {
    const { userId } = req.user
    const { receiverId, coachingRequestId } = req.body

    if (userId === receiverId) {
      return res.status(400).json({ error: 'Cannot call yourself' })
    }

    // Verify receiver exists
    const receiver = await prisma.user.findUnique({
      where: { id: receiverId }
    })

    if (!receiver) {
      return res.status(404).json({ error: 'Receiver not found' })
    }

    // If coaching request, verify user is part of it
    if (coachingRequestId) {
      const request = await prisma.coachingRequest.findFirst({
        where: {
          id: coachingRequestId,
          OR: [
            { studentId: userId, mentorId: receiverId },
            { studentId: receiverId, mentorId: userId }
          ]
        }
      })

      if (!request) {
        return res.status(403).json({ error: 'Access denied' })
      }
    }

    const videoCall = await prisma.videoCall.create({
      data: {
        initiatorId: userId,
        receiverId,
        coachingRequestId,
        status: 'pending'
      },
      include: {
        initiator: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        },
        receiver: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      }
    })

    // Create notification for receiver
    await prisma.notification.create({
      data: {
        type: 'video_call',
        title: 'Appel vidéo',
        message: `${req.user.name} vous appelle en vidéo`,
        userId: receiverId
      }
    })

    res.status(201).json(videoCall)
  } catch (error) {
    console.error('Error starting video call:', error)
    res.status(500).json({ error: 'Failed to start video call' })
  }
}

// Accept video call
export const acceptVideoCall = async (req, res) => {
  try {
    const { userId } = req.user
    const { callId } = req.params

    const videoCall = await prisma.videoCall.findFirst({
      where: {
        id: callId,
        receiverId: userId,
        status: 'pending'
      }
    })

    if (!videoCall) {
      return res.status(404).json({ error: 'Call not found or already answered' })
    }

    const updatedCall = await prisma.videoCall.update({
      where: { id: callId },
      data: {
        status: 'active',
        startedAt: new Date()
      },
      include: {
        initiator: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        },
        receiver: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      }
    })

    res.json(updatedCall)
  } catch (error) {
    console.error('Error accepting video call:', error)
    res.status(500).json({ error: 'Failed to accept video call' })
  }
}

// End video call
export const endVideoCall = async (req, res) => {
  try {
    const { userId } = req.user
    const { callId } = req.params

    const videoCall = await prisma.videoCall.findFirst({
      where: {
        id: callId,
        OR: [
          { initiatorId: userId },
          { receiverId: userId }
        ],
        status: {
          in: ['pending', 'active']
        }
      }
    })

    if (!videoCall) {
      return res.status(404).json({ error: 'Call not found' })
    }

    const startedAt = videoCall.startedAt || new Date()
    const endedAt = new Date()
    const duration = Math.floor((endedAt - startedAt) / 1000)

    const updatedCall = await prisma.videoCall.update({
      where: { id: callId },
      data: {
        status: 'ended',
        endedAt,
        duration: videoCall.status === 'active' ? duration : null
      },
      include: {
        initiator: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        },
        receiver: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      }
    })

    res.json(updatedCall)
  } catch (error) {
    console.error('Error ending video call:', error)
    res.status(500).json({ error: 'Failed to end video call' })
  }
}

// Get video call history
export const getVideoCallHistory = async (req, res) => {
  try {
    const { userId } = req.user
    const { limit = 20, offset = 0 } = req.query

    const calls = await prisma.videoCall.findMany({
      where: {
        OR: [
          { initiatorId: userId },
          { receiverId: userId }
        ]
      },
      include: {
        initiator: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        },
        receiver: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: parseInt(limit),
      skip: parseInt(offset)
    })

    res.json(calls)
  } catch (error) {
    console.error('Error getting video call history:', error)
    res.status(500).json({ error: 'Failed to get call history' })
  }
}

// Get active video call
export const getActiveVideoCall = async (req, res) => {
  try {
    const { userId } = req.user

    const activeCall = await prisma.videoCall.findFirst({
      where: {
        OR: [
          { initiatorId: userId },
          { receiverId: userId }
        ],
        status: {
          in: ['pending', 'active']
        }
      },
      include: {
        initiator: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        },
        receiver: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      }
    })

    res.json(activeCall)
  } catch (error) {
    console.error('Error getting active video call:', error)
    res.status(500).json({ error: 'Failed to get active call' })
  }
}

