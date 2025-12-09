import { v2 as cloudinary } from 'cloudinary'
import dotenv from 'dotenv'

dotenv.config()

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export default cloudinary

export const uploadToCloudinary = async (file, folder = 'data-analysts-guinee') => {
  try {
    const result = await cloudinary.uploader.upload(file.path, {
      folder,
      resource_type: 'auto',
      transformation: [
        { quality: 'auto' },
        { fetch_format: 'auto' }
      ]
    })
    return result
  } catch (error) {
    throw new Error(`Cloudinary upload failed: ${error.message}`)
  }
}

export const uploadBase64ToCloudinary = async (base64String, folder = 'data-analysts-guinee') => {
  try {
    const result = await cloudinary.uploader.upload(base64String, {
      folder,
      resource_type: 'auto',
      transformation: [
        { quality: 'auto' },
        { fetch_format: 'auto' }
      ]
    })
    return result
  } catch (error) {
    throw new Error(`Cloudinary upload failed: ${error.message}`)
  }
}

