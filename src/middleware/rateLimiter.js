import rateLimit from 'express-rate-limit'

// Rate limiter général
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limite de 100 requêtes par IP
  message: 'Trop de requêtes depuis cette IP, veuillez réessayer plus tard.',
  standardHeaders: true,
  legacyHeaders: false,
})

// Rate limiter pour l'authentification
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limite de 5 tentatives de connexion
  message: 'Trop de tentatives de connexion, veuillez réessayer dans 15 minutes.',
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
})

// Rate limiter pour les uploads
export const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 heure
  max: 10, // Limite de 10 uploads par heure
  message: 'Trop d\'uploads, veuillez réessayer plus tard.',
  standardHeaders: true,
  legacyHeaders: false,
})

// Rate limiter pour les envois d'email
export const emailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 heure
  max: 3, // Limite de 3 emails par heure
  message: 'Trop de demandes d\'email, veuillez réessayer plus tard.',
  standardHeaders: true,
  legacyHeaders: false,
})

// Rate limiter pour les messages de chat
export const chatLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 30, // Limite de 30 messages par minute
  message: 'Trop de messages envoyés, veuillez ralentir.',
  standardHeaders: true,
  legacyHeaders: false,
})

