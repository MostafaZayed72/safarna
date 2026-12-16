import { createGalleryPhoto, type GalleryPhotoRecord } from '../../utils/db'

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

  const record: GalleryPhotoRecord = {
    id: `IMG-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    title: body.title?.trim() || '',
    category,
    imageData: body.imageData.trim(),
    createdAt: new Date().toISOString()
  }

  const photo = await createGalleryPhoto(record)
  return { success: true, photo }
})
