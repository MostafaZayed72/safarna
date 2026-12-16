import { listGalleryPhotos, updateGalleryPhoto } from '../../utils/db'
import { deleteFromCloudinaryByUrl, isCloudinaryConfigured, uploadToCloudinary } from '../../utils/cloudinary'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const body = await readBody<{
    title?: string
    category?: string
    imageData?: string
  }>(event)

  if (!id) throw createError({ statusCode: 400, statusMessage: 'Missing photo ID' })

  let nextImageData = body?.imageData
  if (nextImageData && isCloudinaryConfigured() && !nextImageData.includes('res.cloudinary.com') && nextImageData.startsWith('data:image/')) {
    const uploaded = await uploadToCloudinary(nextImageData, 'safarna/gallery')
    if (uploaded) {
      const existing = (await listGalleryPhotos()).find((p) => p.id === id)
      if (existing?.imageData) {
        await deleteFromCloudinaryByUrl(existing.imageData)
      }
      nextImageData = uploaded
    }
  }

  const updated = await updateGalleryPhoto(id, {
    ...(body?.title !== undefined ? { title: body.title.trim() } : {}),
    ...(body?.category !== undefined ? { category: body.category.trim() } : {}),
    ...(nextImageData !== undefined ? { imageData: nextImageData } : {})
  })

  if (!updated) throw createError({ statusCode: 404, statusMessage: 'Photo not found' })
  return { success: true, photo: updated }
})
