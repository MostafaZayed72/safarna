import { createGalleryPhoto, listGalleryPhotos } from '../../utils/db'
import { isCloudinaryConfigured, uploadToCloudinary } from '../../utils/cloudinary'

export default defineEventHandler(async (event) => {
  const body = await readBody<{
    title?: string
    category?: string
    imageData?: string
  }>(event)

  if (!body?.imageData || !body.imageData.trim()) {
    throw createError({ statusCode: 400, statusMessage: 'يرجى اختيار صورة أو إدخال رابطها' })
  }

  const category = body.category?.trim() || 'fleet'
  let finalImageUrl = body.imageData.trim()

  if (isCloudinaryConfigured() && !finalImageUrl.includes('res.cloudinary.com') && finalImageUrl.startsWith('data:image/')) {
    const uploadedUrl = await uploadToCloudinary(finalImageUrl, 'safarna/gallery')
    if (uploadedUrl) {
      finalImageUrl = uploadedUrl
    }
  }

  const photo = await createGalleryPhoto({
    id: `IMG-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    title: body.title?.trim() || '',
    category,
    imageData: finalImageUrl,
    createdAt: new Date().toISOString()
  })

  return { success: true, photo, cloudinaryUsed: isCloudinaryConfigured() }
})
