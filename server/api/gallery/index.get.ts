import { listGalleryPhotos } from '../../utils/db'

export default defineEventHandler(async () => {
  const photos = await listGalleryPhotos()
  return { photos }
})
