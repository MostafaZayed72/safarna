import { createGalleryPhoto, type GalleryPhotoRecord } from '../../utils/db'
import { isCloudinaryConfigured, uploadToCloudinary } from '../../utils/cloudinary'

const VALID_CATEGORIES = ['fleet', 'trips', 'employees', 'events'] as const

export default defineEventHandler(async (event) => {
  const body = await readBody<{
    title?: string
    category?: GalleryPhotoRecord['category']
    imageData?: string
  }>(event)

  if (!body?.imageData || !body.imageData.trim()) {
    throw createError({ statusCode: 400, statusMessage: 'يرجى اختيار صورة أو إدخال رابطها' })
  }

  const category = body.category && VALID_CATEGORIES.includes(body.category) ? body.category : 'fleet'
  let finalImageUrl = body.imageData.trim()

  if (isCloudinaryConfigured() && !finalImageUrl.includes('res.cloudinary.com')) {
    const uploadedUrl = await uploadToCloudinary(finalImageUrl, 'safarna/gallery')
    if (uploadedUrl) {
      finalImageUrl = uploadedUrl
    }
  }

  const record: GalleryPhotoRecord = {
    id: `IMG-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    title: body.title?.trim() || '',
    category,
    imageData: finalImageUrl,
    createdAt: new Date().toISOString()
  }

  const photo = await createGalleryPhoto(record)
  return { success: true, photo, cloudinaryUsed: isCloudinaryConfigured() }
})
