import { v2 as cloudinary } from 'cloudinary'

function configureCloudinary() {
  const config = useRuntimeConfig()
  const cloudName = (config.cloudinaryCloudName || '').trim()
  const apiKey = (config.cloudinaryApiKey || '').trim()
  const apiSecret = (config.cloudinaryApiSecret || '').trim()

  if (!cloudName || !apiKey || !apiSecret) {
    return false
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true
  })

  return true
}

export function isCloudinaryConfigured(): boolean {
  const config = useRuntimeConfig()
  return Boolean(
    (config.cloudinaryCloudName || '').trim() &&
    (config.cloudinaryApiKey || '').trim() &&
    (config.cloudinaryApiSecret || '').trim()
  )
}

export async function uploadToCloudinary(imageData: string, folder = 'safarna/gallery'): Promise<string | null> {
  if (!configureCloudinary()) return null

  const result = await cloudinary.uploader.upload(imageData, {
    folder,
    resource_type: 'image',
    transformation: [
      { width: 1600, crop: 'limit' },
      { quality: 'auto', fetch_format: 'auto' }
    ]
  })

  return result.secure_url
}

export async function deleteFromCloudinaryByUrl(url: string): Promise<void> {
  if (!url.includes('res.cloudinary.com') || !configureCloudinary()) return

  // Extract public_id from https://res.cloudinary.com/<cloud>/image/upload/v123/safarna/gallery/<id>.ext
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+?)\.[a-zA-Z0-9]+(?:\?.*)?$/)
  if (match?.[1]) {
    await cloudinary.uploader.destroy(match[1]).catch(() => {})
  }
}
