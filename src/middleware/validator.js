import { body, param, query, validationResult } from 'express-validator'

// Middleware pour gérer les erreurs de validation
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Erreur de validation',
      details: errors.array().map(err => ({
        field: err.path || err.param,
        message: err.msg,
        value: err.value
      }))
    })
  }
  next()
}

// Sanitization des inputs
export const sanitizeInput = (req, res, next) => {
  // Fonction récursive pour sanitizer les objets
  const sanitize = (obj) => {
    if (typeof obj !== 'object' || obj === null) {
      return typeof obj === 'string' ? obj.trim() : obj
    }
    
    if (Array.isArray(obj)) {
      return obj.map(sanitize)
    }
    
    const sanitized = {}
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        const value = obj[key]
        sanitized[key] = typeof value === 'string' ? value.trim() : sanitize(value)
      }
    }
    return sanitized
  }
  
  if (req.body) {
    req.body = sanitize(req.body)
  }
  if (req.query) {
    req.query = sanitize(req.query)
  }
  if (req.params) {
    req.params = sanitize(req.params)
  }
  
  next()
}

// Validators pour l'authentification
export const validateRegister = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Le nom doit contenir entre 2 et 100 caractères')
    .matches(/^[a-zA-ZÀ-ÿ\s'-]+$/)
    .withMessage('Le nom contient des caractères invalides'),
  
  body('email')
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Email invalide')
    .isLength({ max: 255 })
    .withMessage('Email trop long'),
  
  body('password')
    .isLength({ min: 8 })
    .withMessage('Le mot de passe doit contenir au moins 8 caractères')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Le mot de passe doit contenir au moins une majuscule, une minuscule et un chiffre'),
  
  handleValidationErrors
]

export const validateLogin = [
  body('email')
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Email invalide'),
  
  body('password')
    .notEmpty()
    .withMessage('Le mot de passe est requis'),
  
  handleValidationErrors
]

// Validators pour les ressources
export const validateResource = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Le titre doit contenir entre 3 et 200 caractères'),
  
  body('content')
    .optional()
    .trim()
    .isLength({ max: 10000 })
    .withMessage('Le contenu est trop long (max 10000 caractères)'),
  
  body('category')
    .isIn(['Dataset', 'Tutoriel', 'Outil', 'Template', 'Documentation', 'Code', 'Livre', 'Autre'])
    .withMessage('Catégorie invalide'),
  
  body('tags')
    .optional()
    .isArray()
    .withMessage('Les tags doivent être un tableau'),
  
  body('tags.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Chaque tag doit contenir entre 1 et 50 caractères'),
  
  handleValidationErrors
]

// Validators pour les projets
export const validateProject = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Le titre doit contenir entre 3 et 200 caractères'),
  
  body('description')
    .trim()
    .isLength({ min: 10, max: 5000 })
    .withMessage('La description doit contenir entre 10 et 5000 caractères'),
  
  body('maxMembers')
    .optional()
    .isInt({ min: 2, max: 50 })
    .withMessage('Le nombre maximum de membres doit être entre 2 et 50'),
  
  body('skills')
    .optional()
    .isArray()
    .withMessage('Les compétences doivent être un tableau'),
  
  handleValidationErrors
]

// Validators pour les dons
export const validateDonation = [
  body('amount')
    .isFloat({ min: 1000 })
    .withMessage('Le montant minimum est de 1000 GNF'),
  
  body('donorName')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Le nom doit contenir entre 2 et 100 caractères'),
  
  body('donorEmail')
    .optional()
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Email invalide'),
  
  body('message')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Le message ne peut pas dépasser 500 caractères'),
  
  handleValidationErrors
]

// Validators pour les IDs
export const validateId = [
  param('id')
    .isUUID()
    .withMessage('ID invalide'),
  
  handleValidationErrors
]

// Validators pour la pagination
export const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Le numéro de page doit être un entier positif'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('La limite doit être entre 1 et 100'),
  
  handleValidationErrors
]

// Validators pour la création d'utilisateur par admin
export const validateCreateUser = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Le nom doit contenir entre 2 et 100 caractères')
    .matches(/^[a-zA-ZÀ-ÿ\s'-]+$/)
    .withMessage('Le nom contient des caractères invalides'),
  
  body('email')
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Email invalide')
    .isLength({ max: 255 })
    .withMessage('Email trop long'),
  
  body('password')
    .isLength({ min: 8 })
    .withMessage('Le mot de passe doit contenir au moins 8 caractères')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .optional()
    .withMessage('Le mot de passe doit contenir au moins une majuscule, une minuscule et un chiffre'),
  
  body('role')
    .optional()
    .isIn(['USER', 'ADMIN'])
    .withMessage('Le rôle doit être USER ou ADMIN'),
  
  body('expertiseLevel')
    .optional()
    .isIn(['Débutant', 'Intermédiaire', 'Avancé', 'Expert'])
    .withMessage('Niveau d\'expertise invalide'),
  
  body('bio')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('La bio ne peut pas dépasser 500 caractères'),
  
  handleValidationErrors
]

// Validators pour la modification d'utilisateur
export const validateUpdateUser = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Le nom doit contenir entre 2 et 100 caractères'),
  
  body('email')
    .optional()
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Email invalide'),
  
  body('password')
    .optional()
    .isLength({ min: 8 })
    .withMessage('Le mot de passe doit contenir au moins 8 caractères'),
  
  body('role')
    .optional()
    .isIn(['USER', 'ADMIN'])
    .withMessage('Le rôle doit être USER ou ADMIN'),
  
  body('expertiseLevel')
    .optional()
    .isIn(['Débutant', 'Intermédiaire', 'Avancé', 'Expert'])
    .withMessage('Niveau d\'expertise invalide'),
  
  body('bio')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('La bio ne peut pas dépasser 500 caractères'),
  
  handleValidationErrors
]

