import { listGalleryCategories } from '../../../utils/db'

export default defineEventHandler(async () => {
  const categories = await listGalleryCategories()
  return { categories }
})
