import { deleteGalleryPhoto } from '../../utils/db'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Missing ID' })

  const ok = await deleteGalleryPhoto(id)
  if (!ok) throw createError({ statusCode: 404, statusMessage: 'Photo not found' })
  return { success: true }
})
