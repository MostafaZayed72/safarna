import { deleteGalleryCategory } from '../../../utils/db'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Missing category ID' })

  const ok = await deleteGalleryCategory(id)
  if (!ok) throw createError({ statusCode: 404, statusMessage: 'Category not found' })
  return { success: true }
})
