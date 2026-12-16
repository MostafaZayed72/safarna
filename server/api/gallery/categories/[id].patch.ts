import { updateGalleryCategory } from '../../../utils/db'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const body = await readBody<{ nameAr?: string; nameEn?: string; sortOrder?: number }>(event)
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Missing category ID' })

  const updated = await updateGalleryCategory(id, {
    ...(body?.nameAr !== undefined ? { nameAr: body.nameAr.trim() } : {}),
    ...(body?.nameEn !== undefined ? { nameEn: body.nameEn.trim() } : {}),
    ...(body?.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {})
  })
  if (!updated) throw createError({ statusCode: 404, statusMessage: 'Category not found' })
  return { success: true, category: updated }
})
