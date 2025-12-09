import helmet from 'helmet'

// Configuration Helmet pour la sécurité
export const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
  crossOriginEmbedderPolicy: false, // Nécessaire pour certaines intégrations
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
})

// Protection CSRF (à implémenter avec csrf)
export const csrfProtection = (req, res, next) => {
  // Skip CSRF pour les webhooks et certaines routes
  if (req.path.startsWith('/api/payments/webhook') || 
      req.path.startsWith('/api/auth/google')) {
    return next()
  }
  // TODO: Implémenter CSRF token validation
  next()
}

// Validation de l'origine des requêtes
export const validateOrigin = (req, res, next) => {
  const allowedOrigins = [
    process.env.FRONTEND_URL,
    'http://localhost:3001',
    'http://localhost:5173',
    'http://localhost:5174'
  ]
  
  const origin = req.headers.origin
  if (origin && allowedOrigins.includes(origin)) {
    return next()
  }
  
  // Autoriser les requêtes sans origine (Postman, curl, etc.)
  if (!origin) {
    return next()
  }
  
  // En production, rejeter les origines non autorisées
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ error: 'Origine non autorisée' })
  }
  
  next()
}

// Protection contre les attaques par force brute
export const bruteForceProtection = (req, res, next) => {
  // Cette logique peut être combinée avec rate limiting
  // Pour une protection plus avancée, utiliser express-brute
  next()
}

// Validation des headers de sécurité
export const validateSecurityHeaders = (req, res, next) => {
  // Vérifier que les requêtes sensibles ont les bons headers
  if (req.method === 'POST' || req.method === 'PUT' || req.method === 'DELETE') {
    const contentType = req.headers['content-type']
    if (!contentType || !contentType.includes('application/json')) {
      return res.status(400).json({ 
        error: 'Content-Type doit être application/json' 
      })
    }
  }
  next()
}

