import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d'

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET must be defined in environment variables')
}

export const generateToken = (userId, role) => {
  if (!userId || !role) {
    throw new Error('UserId and role are required to generate token')
  }
  
  return jwt.sign(
    { userId, role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  )
}

export const verifyToken = (token) => {
  if (!token) {
    throw new Error('Token is required')
  }
  
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Token expiré')
    }
    if (error.name === 'JsonWebTokenError') {
      throw new Error('Token invalide')
    }
    throw error
  }
}

export const decodeToken = (token) => {
  try {
    return jwt.decode(token)
  } catch (error) {
    return null
  }
}

