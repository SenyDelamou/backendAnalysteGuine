import multer from 'multer'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Configuration du stockage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads')
    
    // Créer le dossier s'il n'existe pas
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true })
    }
    
    cb(null, uploadDir)
  },
  filename: (req, file, cb) => {
    // Générer un nom de fichier unique
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    const ext = path.extname(file.originalname)
    cb(null, file.fieldname + '-' + uniqueSuffix + ext)
  }
})

// Types de fichiers autorisés
const allowedImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
const allowedDocumentTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
const allowedVideoTypes = ['video/mp4', 'video/webm', 'video/ogg']

// Validation des types de fichiers
const fileFilter = (req, file, cb) => {
  const fileType = file.mimetype
  
  // Vérifier le type selon le champ
  if (file.fieldname === 'image' || file.fieldname === 'avatar') {
    if (allowedImageTypes.includes(fileType)) {
      return cb(null, true)
    }
    return cb(new Error('Type de fichier image invalide. Formats acceptés: JPEG, PNG, GIF, WebP'))
  }
  
  if (file.fieldname === 'document' || file.fieldname === 'file') {
    if (allowedDocumentTypes.includes(fileType) || allowedImageTypes.includes(fileType)) {
      return cb(null, true)
    }
    return cb(new Error('Type de fichier invalide. Formats acceptés: PDF, DOC, DOCX, Images'))
  }
  
  if (file.fieldname === 'video') {
    if (allowedVideoTypes.includes(fileType)) {
      return cb(null, true)
    }
    return cb(new Error('Type de fichier vidéo invalide. Formats acceptés: MP4, WebM, OGG'))
  }
  
  cb(new Error('Type de fichier non autorisé'))
}

// Configuration Multer
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
    files: 5 // Maximum 5 fichiers
  }
})

// Middleware pour upload d'images
export const uploadImage = upload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'avatar', maxCount: 1 }
])

// Middleware pour upload de documents
export const uploadDocument = upload.fields([
  { name: 'document', maxCount: 1 },
  { name: 'file', maxCount: 1 }
])

// Middleware pour upload multiple
export const uploadMultiple = upload.array('files', 10)

// Gestion des erreurs Multer
export const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ 
        error: 'Fichier trop volumineux. Taille maximum: 10MB' 
      })
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({ 
        error: 'Trop de fichiers. Maximum: 5 fichiers' 
      })
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({ 
        error: 'Champ de fichier inattendu' 
      })
    }
    return res.status(400).json({ error: err.message })
  }
  
  if (err) {
    return res.status(400).json({ error: err.message })
  }
  
  next()
}
