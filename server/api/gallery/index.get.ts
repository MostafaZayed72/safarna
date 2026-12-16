import { isGallerySupabaseReady, listGalleryPhotos } from '../../utils/db'

export default defineEventHandler(async () => {
  const [photos, supabaseReady] = await Promise.all([
    listGalleryPhotos(),
    isGallerySupabaseReady()
  ])
  return {
    photos,
    supabaseReady
  }
})
