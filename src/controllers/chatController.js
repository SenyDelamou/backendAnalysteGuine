import prisma from '../config/database.js'

// Get or create chat room between two users
export const getOrCreateChatRoom = async (req, res) => {
  try {
    const { userId } = req.user
    const { otherUserId } = req.params

    if (userId === otherUserId) {
      return res.status(400).json({ error: 'Cannot create chat room with yourself' })
    }

    // Check if room already exists
    let room = await prisma.chatRoom.findFirst({
      where: {
        type: 'direct',
        participants: {
          every: {
            userId: {
              in: [userId, otherUserId]
            }
          }
        }
      },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatar: true,
                email: true
              }
            }
          }
        }
      }
    })

    if (!room) {
      // Create new room
      room = await prisma.chatRoom.create({
        data: {
          type: 'direct',
          participants: {
            create: [
              { userId },
              { userId: otherUserId }
            ]
          }
        },
        include: {
          participants: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  avatar: true,
                  email: true
                }
              }
            }
          }
        }
      })
    }

    res.json(room)
  } catch (error) {
    console.error('Error getting/creating chat room:', error)
    res.status(500).json({ error: 'Failed to get or create chat room' })
  }
}

// Get coaching chat messages
export const getCoachingChatMessages = async (req, res) => {
  try {
    const { userId } = req.user
    const { requestId } = req.params

    // Verify user is part of the coaching request
    const request = await prisma.coachingRequest.findFirst({
      where: {
        id: requestId,
        OR: [
          { studentId: userId },
          { mentorId: userId }
        ]
      }
    })

    if (!request) {
      return res.status(403).json({ error: 'Access denied' })
    }

    const messages = await prisma.chatMessage.findMany({
      where: {
        coachingRequestId: requestId
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      },
      orderBy: {
        createdAt: 'asc'
      }
    })

    res.json(messages)
  } catch (error) {
    console.error('Error getting coaching chat messages:', error)
    res.status(500).json({ error: 'Failed to get messages' })
  }
}

// Send coaching chat message
export const sendCoachingChatMessage = async (req, res) => {
  try {
    const { userId } = req.user
    const { requestId } = req.body
    const { content, type, audioUrl, imageUrl } = req.body

    // Verify user is part of the coaching request
    const request = await prisma.coachingRequest.findFirst({
      where: {
        id: requestId,
        OR: [
          { studentId: userId },
          { mentorId: userId }
        ]
      },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        },
        mentor: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      }
    })

    if (!request) {
      return res.status(403).json({ error: 'Access denied' })
    }

    const receiverId = request.studentId === userId ? request.mentorId : request.studentId

    const message = await prisma.chatMessage.create({
      data: {
        content,
        type: type || 'text',
        audioUrl,
        imageUrl,
        senderId: userId,
        receiverId,
        coachingRequestId: requestId
      },
      include: {
        sender: {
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
        type: 'coaching_message',
        title: 'Nouveau message',
        message: `${request.studentId === userId ? request.student.name : request.mentor.name} vous a envoyé un message`,
        userId: receiverId
      }
    })

    res.status(201).json(message)
  } catch (error) {
    console.error('Error sending message:', error)
    res.status(500).json({ error: 'Failed to send message' })
  }
}

// Get community chat messages
export const getCommunityChatMessages = async (req, res) => {
  try {
    const { limit = 50, offset = 0 } = req.query

    // Get or create community chat room
    let room = await prisma.chatRoom.findFirst({
      where: {
        type: 'community'
      }
    })

    if (!room) {
      room = await prisma.chatRoom.create({
        data: {
          type: 'community',
          name: 'Chat Communautaire'
        }
      })
    }

    const messages = await prisma.chatMessage.findMany({
      where: {
        roomId: room.id
      },
      include: {
        sender: {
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

    res.json({
      messages: messages.reverse(),
      room
    })
  } catch (error) {
    console.error('Error getting community chat messages:', error)
    res.status(500).json({ error: 'Failed to get messages' })
  }
}

// Send community chat message
export const sendCommunityChatMessage = async (req, res) => {
  try {
    const { userId } = req.user
    const { content, type, audioUrl, imageUrl } = req.body

    // Get or create community chat room
    let room = await prisma.chatRoom.findFirst({
      where: {
        type: 'community'
      }
    })

    if (!room) {
      room = await prisma.chatRoom.create({
        data: {
          type: 'community',
          name: 'Chat Communautaire'
        }
      })
    }

    // Add user to room if not already
    const participant = await prisma.chatRoomParticipant.findUnique({
      where: {
        userId_roomId: {
          userId,
          roomId: room.id
        }
      }
    })

    if (!participant) {
      await prisma.chatRoomParticipant.create({
        data: {
          userId,
          roomId: room.id
        }
      })
    }

    const message = await prisma.chatMessage.create({
      data: {
        content,
        type: type || 'text',
        audioUrl,
        imageUrl,
        senderId: userId,
        roomId: room.id
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      }
    })

    res.status(201).json(message)
  } catch (error) {
    console.error('Error sending community message:', error)
    res.status(500).json({ error: 'Failed to send message' })
  }
}

// Get user chat rooms
export const getUserChatRooms = async (req, res) => {
  try {
    const { userId } = req.user

    const rooms = await prisma.chatRoom.findMany({
      where: {
        participants: {
          some: {
            userId
          }
        }
      },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatar: true,
                email: true
              }
            }
          }
        },
        messages: {
          take: 1,
          orderBy: {
            createdAt: 'desc'
          },
          include: {
            sender: {
              select: {
                id: true,
                name: true,
                avatar: true
              }
            }
          }
        }
      },
      orderBy: {
        updatedAt: 'desc'
      }
    })

    res.json(rooms)
  } catch (error) {
    console.error('Error getting user chat rooms:', error)
    res.status(500).json({ error: 'Failed to get chat rooms' })
  }
}

