import { Server } from 'socket.io'
import jwt from 'jsonwebtoken'
import prisma from '../config/database.js'

let io = null

export const initializeWebSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:3001',
      credentials: true
    }
  })

  // Authentication middleware for Socket.IO
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1]
      
      if (!token) {
        return next(new Error('Authentication error: No token provided'))
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          name: true,
          email: true,
          avatar: true,
          role: true
        }
      })

      if (!user) {
        return next(new Error('Authentication error: User not found'))
      }

      socket.userId = user.id
      socket.user = user
      next()
    } catch (error) {
      next(new Error('Authentication error: Invalid token'))
    }
  })

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user.name} (${socket.userId})`)

    // Join user's personal room
    socket.join(`user:${socket.userId}`)

    // Join coaching request room
    socket.on('join-coaching-room', async (requestId) => {
      try {
        // Verify user is part of the coaching request
        const request = await prisma.coachingRequest.findFirst({
          where: {
            id: requestId,
            OR: [
              { studentId: socket.userId },
              { mentorId: socket.userId }
            ]
          }
        })

        if (request) {
          socket.join(`coaching:${requestId}`)
          socket.emit('joined-room', { room: `coaching:${requestId}` })
        } else {
          socket.emit('error', { message: 'Access denied to coaching room' })
        }
      } catch (error) {
        console.error('Error joining coaching room:', error)
        socket.emit('error', { message: 'Failed to join room' })
      }
    })

    // Join community chat room
    socket.on('join-community-room', () => {
      socket.join('community:chat')
      socket.emit('joined-room', { room: 'community:chat' })
    })

    // Handle coaching chat messages
    socket.on('coaching-message', async (data) => {
      try {
        const { requestId, content, type, audioUrl, imageUrl } = data

        // Verify user is part of the coaching request
        const request = await prisma.coachingRequest.findFirst({
          where: {
            id: requestId,
            OR: [
              { studentId: socket.userId },
              { mentorId: socket.userId }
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
          socket.emit('error', { message: 'Access denied' })
          return
        }

        const receiverId = request.studentId === socket.userId ? request.mentorId : request.studentId

        // Save message to database
        const message = await prisma.chatMessage.create({
          data: {
            content,
            type: type || 'text',
            audioUrl,
            imageUrl,
            senderId: socket.userId,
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

        // Emit to all users in the coaching room
        io.to(`coaching:${requestId}`).emit('new-message', message)

        // Create notification for receiver
        await prisma.notification.create({
          data: {
            type: 'coaching_message',
            title: 'Nouveau message',
            message: `${socket.user.name} vous a envoyé un message`,
            userId: receiverId
          }
        })

        // Notify receiver
        io.to(`user:${receiverId}`).emit('notification', {
          type: 'coaching_message',
          title: 'Nouveau message',
          message: `${socket.user.name} vous a envoyé un message`
        })
      } catch (error) {
        console.error('Error handling coaching message:', error)
        socket.emit('error', { message: 'Failed to send message' })
      }
    })

    // Handle community chat messages
    socket.on('community-message', async (data) => {
      try {
        const { content, type, audioUrl, imageUrl } = data

        // Get or create community chat room
        let room = await prisma.chatRoom.findFirst({
          where: { type: 'community' }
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
              userId: socket.userId,
              roomId: room.id
            }
          }
        })

        if (!participant) {
          await prisma.chatRoomParticipant.create({
            data: {
              userId: socket.userId,
              roomId: room.id
            }
          })
        }

        // Save message to database
        const message = await prisma.chatMessage.create({
          data: {
            content,
            type: type || 'text',
            audioUrl,
            imageUrl,
            senderId: socket.userId,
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

        // Emit to all users in community room
        io.to('community:chat').emit('new-message', message)
      } catch (error) {
        console.error('Error handling community message:', error)
        socket.emit('error', { message: 'Failed to send message' })
      }
    })

    // Handle video call signaling
    socket.on('video-call-offer', async (data) => {
      try {
        const { receiverId, offer, coachingRequestId } = data

        // Verify receiver exists
        const receiver = await prisma.user.findUnique({
          where: { id: receiverId }
        })

        if (!receiver) {
          socket.emit('error', { message: 'Receiver not found' })
          return
        }

        // If coaching request, verify access
        if (coachingRequestId) {
          const request = await prisma.coachingRequest.findFirst({
            where: {
              id: coachingRequestId,
              OR: [
                { studentId: socket.userId, mentorId: receiverId },
                { studentId: receiverId, mentorId: socket.userId }
              ]
            }
          })

          if (!request) {
            socket.emit('error', { message: 'Access denied' })
            return
          }
        }

        // Create video call record
        const videoCall = await prisma.videoCall.create({
          data: {
            initiatorId: socket.userId,
            receiverId,
            coachingRequestId,
            status: 'pending'
          }
        })

        // Send offer to receiver
        io.to(`user:${receiverId}`).emit('video-call-offer', {
          callId: videoCall.id,
          offer,
          from: {
            id: socket.user.id,
            name: socket.user.name,
            avatar: socket.user.avatar
          }
        })

        // Create notification
        await prisma.notification.create({
          data: {
            type: 'video_call',
            title: 'Appel vidéo',
            message: `${socket.user.name} vous appelle en vidéo`,
            userId: receiverId
          }
        })
      } catch (error) {
        console.error('Error handling video call offer:', error)
        socket.emit('error', { message: 'Failed to initiate call' })
      }
    })

    socket.on('video-call-answer', async (data) => {
      try {
        const { callId, answer } = data

        const videoCall = await prisma.videoCall.findFirst({
          where: {
            id: callId,
            receiverId: socket.userId,
            status: 'pending'
          }
        })

        if (!videoCall) {
          socket.emit('error', { message: 'Call not found' })
          return
        }

        // Update call status
        await prisma.videoCall.update({
          where: { id: callId },
          data: {
            status: 'active',
            startedAt: new Date()
          }
        })

        // Send answer to initiator
        io.to(`user:${videoCall.initiatorId}`).emit('video-call-answer', {
          callId,
          answer,
          from: {
            id: socket.user.id,
            name: socket.user.name,
            avatar: socket.user.avatar
          }
        })
      } catch (error) {
        console.error('Error handling video call answer:', error)
        socket.emit('error', { message: 'Failed to answer call' })
      }
    })

    socket.on('video-call-ice-candidate', (data) => {
      const { callId, candidate, receiverId } = data
      io.to(`user:${receiverId}`).emit('video-call-ice-candidate', {
        callId,
        candidate
      })
    })

    socket.on('video-call-end', async (data) => {
      try {
        const { callId } = data

        const videoCall = await prisma.videoCall.findFirst({
          where: {
            id: callId,
            OR: [
              { initiatorId: socket.userId },
              { receiverId: socket.userId }
            ],
            status: {
              in: ['pending', 'active']
            }
          }
        })

        if (videoCall) {
          const startedAt = videoCall.startedAt || new Date()
          const endedAt = new Date()
          const duration = Math.floor((endedAt - startedAt) / 1000)

          await prisma.videoCall.update({
            where: { id: callId },
            data: {
              status: 'ended',
              endedAt,
              duration: videoCall.status === 'active' ? duration : null
            }
          })

          const otherUserId = videoCall.initiatorId === socket.userId 
            ? videoCall.receiverId 
            : videoCall.initiatorId

          io.to(`user:${otherUserId}`).emit('video-call-ended', { callId })
        }
      } catch (error) {
        console.error('Error ending video call:', error)
      }
    })

    // Handle typing indicators
    socket.on('typing-start', (data) => {
      const { requestId, roomId } = data
      if (requestId) {
        socket.to(`coaching:${requestId}`).emit('user-typing', {
          userId: socket.userId,
          userName: socket.user.name
        })
      } else if (roomId) {
        socket.to(`room:${roomId}`).emit('user-typing', {
          userId: socket.userId,
          userName: socket.user.name
        })
      }
    })

    socket.on('typing-stop', (data) => {
      const { requestId, roomId } = data
      if (requestId) {
        socket.to(`coaching:${requestId}`).emit('user-stopped-typing', {
          userId: socket.userId
        })
      } else if (roomId) {
        socket.to(`room:${roomId}`).emit('user-stopped-typing', {
          userId: socket.userId
        })
      }
    })

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user.name} (${socket.userId})`)
    })
  })

  return io
}

export const getIO = () => {
  if (!io) {
    throw new Error('Socket.IO not initialized')
  }
  return io
}

