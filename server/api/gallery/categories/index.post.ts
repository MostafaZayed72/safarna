import { createGalleryCategory, listGalleryCategories } from '../../../utils/db'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ nameAr?: string; nameEn?: string }>(event)
  if (!body?.nameAr?.trim() || !body?.nameEn?.trim()) {
    throw createError({ statusCode: 400, statusMessage: 'يرجى إدخال اسم التصنيف بالعربية والإنجليزية' })
  }

  const existing = await listGalleryCategories()
  const slugBase = body.nameEn
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'cat'
  const id = existing.some((c) => c.id === slugBase) ? `${slugBase}-${Date.now().toString().slice(-4)}` : slugBase

  const category = await createGalleryCategory({
    id,
    nameAr: body.nameAr.trim(),
    nameEn: body.nameEn.trim(),
    sortOrder: existing.length + 1,
    createdAt: new Date().toISOString()
  })

  return { success: true, category }
})
