# API Documentation - Data Analysts Guinée

## Base URL
```
http://localhost:3000/api
```

## Authentication
Most endpoints require authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/google` - Google OAuth login
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password
- `GET /api/auth/me` - Get current user (authenticated)

### Resources/Articles (`/api/resources`)
- `GET /api/resources` - Get all resources (with filters: category, search, page, limit, sort)
- `GET /api/resources/:id` - Get resource by ID
- `POST /api/resources` - Create resource (authenticated)
- `PUT /api/resources/:id` - Update resource (authenticated, owner only)
- `DELETE /api/resources/:id` - Delete resource (authenticated, owner only)
- `POST /api/resources/:id/view` - Record resource view
- `POST /api/resources/:id/like` - Like resource
- `POST /api/resources/:id/download` - Record download

### Projects (`/api/projects`)
- `GET /api/projects` - Get all projects (with filters: status, search, page, limit)
- `GET /api/projects/:id` - Get project by ID
- `POST /api/projects` - Create project (authenticated)
- `PUT /api/projects/:id` - Update project (authenticated, owner only)
- `DELETE /api/projects/:id` - Delete project (authenticated, owner/admin only)
- `POST /api/projects/:id/join` - Join project (authenticated)
- `DELETE /api/projects/:id/leave` - Leave project (authenticated)

### Challenges (`/api/challenges`)
- `GET /api/challenges` - Get all challenges (with filters: status, difficulty, search)
- `GET /api/challenges/:id` - Get challenge by ID
- `POST /api/challenges` - Create challenge (authenticated, admin only)
- `PUT /api/challenges/:id` - Update challenge (authenticated, admin only)
- `DELETE /api/challenges/:id` - Delete challenge (authenticated, admin only)
- `POST /api/challenges/:id/participate` - Participate in challenge (authenticated)
- `DELETE /api/challenges/:id/participate` - Leave challenge (authenticated)

### Forum (`/api/forum`)
- `GET /api/forum/topics` - Get all topics (with filters: category, status, search, page)
- `GET /api/forum/topics/:id` - Get topic by ID
- `POST /api/forum/topics` - Create topic (authenticated)
- `PUT /api/forum/topics/:id` - Update topic (authenticated, owner only)
- `DELETE /api/forum/topics/:id` - Delete topic (authenticated, owner/admin only)
- `POST /api/forum/topics/:id/replies` - Add reply to topic (authenticated)
- `PUT /api/forum/replies/:id` - Update reply (authenticated, owner only)
- `DELETE /api/forum/replies/:id` - Delete reply (authenticated, owner/admin only)
- `PUT /api/forum/topics/:id/resolve` - Mark topic as resolved (authenticated, owner only)

### Coaching (`/api/coaching`)
- `GET /api/coaching/mentors` - Get all mentors
- `GET /api/coaching/requests` - Get user's coaching requests (authenticated)
- `GET /api/coaching/requests/received` - Get received coaching requests (authenticated)
- `POST /api/coaching/requests` - Create coaching request (authenticated)
- `PUT /api/coaching/requests/:id/accept` - Accept coaching request (authenticated, mentor only)
- `PUT /api/coaching/requests/:id/reject` - Reject coaching request (authenticated, mentor only)
- `PUT /api/coaching/requests/:id/complete` - Mark request as completed (authenticated)

### Chat (`/api/chat`)
- `GET /api/chat/coaching/:requestId` - Get coaching chat messages (authenticated)
- `POST /api/chat/coaching` - Send coaching chat message (authenticated)
- `GET /api/chat/community` - Get community chat messages
- `POST /api/chat/community` - Send community chat message (authenticated)
- `GET /api/chat/rooms` - Get user's chat rooms (authenticated)
- `GET /api/chat/rooms/:otherUserId` - Get or create direct chat room (authenticated)

### Video Calls (`/api/video-calls`)
- `POST /api/video-calls` - Start video call (authenticated)
- `GET /api/video-calls/active` - Get active video call (authenticated)
- `GET /api/video-calls/history` - Get video call history (authenticated)
- `POST /api/video-calls/:callId/accept` - Accept video call (authenticated)
- `POST /api/video-calls/:callId/end` - End video call (authenticated)

### Statistics (`/api/stats`)
- `GET /api/stats/home` - Get home page statistics (public)
- `GET /api/stats/dashboard` - Get user dashboard statistics (authenticated)
- `GET /api/stats/admin` - Get admin dashboard statistics (authenticated, admin only)

### Users (`/api/users`)
- `GET /api/users` - Get all users (with filters: search, expertiseLevel, page)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user profile (authenticated, owner only)
- `GET /api/users/:id/badges` - Get user badges
- `GET /api/users/:id/activity` - Get user activity

### Testimonials (`/api/testimonials`)
- `GET /api/testimonials` - Get all testimonials
- `POST /api/testimonials` - Create testimonial (authenticated)
- `PUT /api/testimonials/:id` - Update testimonial (authenticated, owner only)
- `DELETE /api/testimonials/:id` - Delete testimonial (authenticated, owner/admin only)
- `POST /api/testimonials/:id/like` - Like testimonial (authenticated)
- `POST /api/testimonials/:id/comments` - Add comment to testimonial (authenticated)

### Favorites (`/api/favorites`)
- `GET /api/favorites` - Get user favorites (authenticated)
- `POST /api/favorites` - Add favorite (authenticated)
- `DELETE /api/favorites/:id` - Remove favorite (authenticated)

### Notifications (`/api/notifications`)
- `GET /api/notifications` - Get user notifications (authenticated)
- `PUT /api/notifications/:id/read` - Mark notification as read (authenticated)
- `PUT /api/notifications/read-all` - Mark all notifications as read (authenticated)
- `DELETE /api/notifications/:id` - Delete notification (authenticated)

### Donations (`/api/donations`)
- `GET /api/donations` - Get donations (admin only)
- `POST /api/donations` - Create donation
- `GET /api/donations/stats` - Get donation statistics (admin only)
- `GET /api/donations/recent` - Get recent donations

### Payments (`/api/payments`)
- `POST /api/payments` - Create payment (authenticated)
- `GET /api/payments/:id` - Get payment by ID (authenticated)
- `POST /api/payments/:id/verify` - Verify payment (authenticated)

---

## WebSocket Events

### Connection
Connect with authentication token:
```javascript
const socket = io('http://localhost:3000', {
  auth: {
    token: 'your-jwt-token'
  }
})
```

### Coaching Chat
- `join-coaching-room` - Join coaching request chat room
  ```javascript
  socket.emit('join-coaching-room', requestId)
  ```
- `coaching-message` - Send coaching chat message
  ```javascript
  socket.emit('coaching-message', {
    requestId: '...',
    content: '...',
    type: 'text', // or 'audio', 'image'
    audioUrl: '...', // optional
    imageUrl: '...' // optional
  })
  ```
- `new-message` - Receive new message
  ```javascript
  socket.on('new-message', (message) => {
    // Handle new message
  })
  ```

### Community Chat
- `join-community-room` - Join community chat
  ```javascript
  socket.emit('join-community-room')
  ```
- `community-message` - Send community message
  ```javascript
  socket.emit('community-message', {
    content: '...',
    type: 'text'
  })
  ```

### Video Calls
- `video-call-offer` - Send WebRTC offer
  ```javascript
  socket.emit('video-call-offer', {
    receiverId: '...',
    offer: {...},
    coachingRequestId: '...' // optional
  })
  ```
- `video-call-answer` - Send WebRTC answer
  ```javascript
  socket.emit('video-call-answer', {
    callId: '...',
    answer: {...}
  })
  ```
- `video-call-ice-candidate` - Send ICE candidate
  ```javascript
  socket.emit('video-call-ice-candidate', {
    callId: '...',
    candidate: {...},
    receiverId: '...'
  })
  ```
- `video-call-end` - End video call
  ```javascript
  socket.emit('video-call-end', { callId: '...' })
  ```

### Typing Indicators
- `typing-start` - User started typing
  ```javascript
  socket.emit('typing-start', { requestId: '...' })
  ```
- `typing-stop` - User stopped typing
  ```javascript
  socket.emit('typing-stop', { requestId: '...' })
  ```
- `user-typing` - Receive typing indicator
  ```javascript
  socket.on('user-typing', ({ userId, userName }) => {
    // Handle typing indicator
  })
  ```

---

## Response Formats

### Success Response
```json
{
  "data": {...},
  "message": "Success message"
}
```

### Error Response
```json
{
  "error": "Error message",
  "details": {...} // optional
}
```

### Paginated Response
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

---

## Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

---

## Environment Variables
```env
DATABASE_URL=postgresql://user:password@localhost:5432/dbname
JWT_SECRET=your-secret-key
FRONTEND_URL=http://localhost:3001
PORT=3000
NODE_ENV=development
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

---

## Database Schema
See `prisma/schema.prisma` for complete database schema.

## Setup Instructions
1. Install dependencies: `npm install`
2. Setup database: `npm run prisma:migrate`
3. Generate Prisma client: `npm run prisma:generate`
4. Start server: `npm run dev`

