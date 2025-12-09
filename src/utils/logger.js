// Simple logger utility
// For production, use Winston or Pino

const logLevels = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3
}

const currentLevel = process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? 'INFO' : 'DEBUG')

const shouldLog = (level) => {
  return logLevels[level] <= logLevels[currentLevel]
}

const formatMessage = (level, message, data = null) => {
  const timestamp = new Date().toISOString()
  const logData = data ? `\nData: ${JSON.stringify(data, null, 2)}` : ''
  return `[${timestamp}] [${level}] ${message}${logData}`
}

export const logger = {
  error: (message, error = null) => {
    if (shouldLog('ERROR')) {
      console.error(formatMessage('ERROR', message, error))
      // In production, send to error tracking service (Sentry, etc.)
    }
  },

  warn: (message, data = null) => {
    if (shouldLog('WARN')) {
      console.warn(formatMessage('WARN', message, data))
    }
  },

  info: (message, data = null) => {
    if (shouldLog('INFO')) {
      console.log(formatMessage('INFO', message, data))
    }
  },

  debug: (message, data = null) => {
    if (shouldLog('DEBUG')) {
      console.log(formatMessage('DEBUG', message, data))
    }
  }
}

// Log HTTP requests
export const logRequest = (req, res, next) => {
  const start = Date.now()
  
  res.on('finish', () => {
    const duration = Date.now() - start
    const logData = {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('user-agent')
    }
    
    if (res.statusCode >= 500) {
      logger.error('HTTP Request Error', logData)
    } else if (res.statusCode >= 400) {
      logger.warn('HTTP Request Warning', logData)
    } else {
      logger.info('HTTP Request', logData)
    }
    
    // Log slow requests
    if (duration > 1000) {
      logger.warn('Slow Request Detected', { ...logData, threshold: '1s' })
    }
  })
  
  next()
}

