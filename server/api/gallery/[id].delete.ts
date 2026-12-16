import { deleteGalleryPhoto, listGalleryPhotos } from '../../utils/db'
import { deleteFromCloudinaryByUrl } from '../../utils/cloudinary'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Missing ID' })

  const photos = await listGalleryPhotos()
  const target = photos.find((p) => p.id === id)
  if (target?.imageData) {
    await deleteFromCloudinaryByUrl(target.imageData)
  }

  const ok = await deleteGalleryPhoto(id)
  if (!ok) throw createError({ statusCode: 404, statusMessage: 'Photo not found' })
  return { success: true }
})
