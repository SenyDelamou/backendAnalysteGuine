import { logger } from '../utils/logger.js'

// Middleware pour logger les requêtes importantes
export const requestLogger = (req, res, next) => {
  // Logger seulement les requêtes importantes (POST, PUT, DELETE)
  if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
    logger.info('Request', {
      method: req.method,
      path: req.path,
      ip: req.ip,
      userId: req.user?.id,
      body: req.method === 'GET' ? undefined : sanitizeBody(req.body)
    })
  }
  
  next()
}

// Sanitize le body pour ne pas logger les mots de passe
const sanitizeBody = (body) => {
  if (!body || typeof body !== 'object') {
    return body
  }
  
  const sanitized = { ...body }
  const sensitiveFields = ['password', 'currentPassword', 'newPassword', 'token', 'secret']
  
  sensitiveFields.forEach(field => {
    if (sanitized[field]) {
      sanitized[field] = '***REDACTED***'
    }
  })
  
  return sanitized
}

