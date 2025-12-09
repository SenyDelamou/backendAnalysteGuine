import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import { createServer } from 'http'
import { initializeWebSocket } from './services/websocket.js'
import { generalLimiter } from './middleware/rateLimiter.js'
import { securityHeaders, validateOrigin, validateSecurityHeaders } from './middleware/security.js'
import { sanitizeInput } from './middleware/validator.js'

// Import routes
import authRoutes from './routes/auth.js'
import resourceRoutes from './routes/resources.js'
import projectRoutes from './routes/projects.js'
import challengeRoutes from './routes/challenges.js'
import forumRoutes from './routes/forum.js'
import userRoutes from './routes/users.js'
import testimonialRoutes from './routes/testimonials.js'
import favoriteRoutes from './routes/favorites.js'
import coachingRoutes from './routes/coaching.js'
import notificationRoutes from './routes/notifications.js'
import paymentRoutes from './routes/payments.js'
import donationRoutes from './routes/donations.js'
import projectMemberRoutes from './routes/projectMembers.js'
import challengeParticipantRoutes from './routes/challengeParticipants.js'
import chatRoutes from './routes/chat.js'
import videoCallRoutes from './routes/videoCalls.js'
import statsRoutes from './routes/stats.js'

// Load environment variables
dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const server = createServer(app)
const PORT = process.env.PORT || 3000

// Initialize WebSocket
initializeWebSocket(server)

// Security Middleware
app.use(securityHeaders)
app.use(validateOrigin)
app.use(validateSecurityHeaders)

// CORS Configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3001',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}))

// Body Parser avec limites
app.use(express.json({ 
  limit: '10mb',
  verify: (req, res, buf) => {
    try {
      JSON.parse(buf)
    } catch (e) {
      res.status(400).json({ error: 'JSON invalide' })
      throw new Error('Invalid JSON')
    }
  }
}))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Sanitization des inputs
app.use(sanitizeInput)

// Request logging
import { logRequest } from './utils/logger.js'
app.use(logRequest)

// Rate Limiting général
app.use('/api', generalLimiter)

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Data Analysts Guinée API is running',
    timestamp: new Date().toISOString()
  })
})

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/resources', resourceRoutes)
app.use('/api/projects', projectRoutes)
app.use('/api/challenges', challengeRoutes)
app.use('/api/forum', forumRoutes)
app.use('/api/users', userRoutes)
app.use('/api/testimonials', testimonialRoutes)
app.use('/api/favorites', favoriteRoutes)
app.use('/api/coaching', coachingRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/payments', paymentRoutes)
app.use('/api/donations', donationRoutes)
app.use('/api/projects', projectMemberRoutes)
app.use('/api/challenges', challengeParticipantRoutes)
app.use('/api/chat', chatRoutes)
app.use('/api/video-calls', videoCallRoutes)
app.use('/api/stats', statsRoutes)

// Error handling middleware (must be last)
import { errorHandler } from './utils/errorHandler.js'
app.use(errorHandler)

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' })
})

// Start server
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
  console.log(`📡 API available at http://localhost:${PORT}/api`)
  console.log(`🔌 WebSocket server initialized`)
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`)
})

export default app

