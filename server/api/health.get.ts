import { isSupabaseConfigured } from '../utils/supabase'
import { isCloudinaryConfigured } from '../utils/cloudinary'

export default defineEventHandler(() => {
  return {
    ok: true,
    supabaseConnected: isSupabaseConfigured(),
    cloudinaryConnected: isCloudinaryConfigured()
  }
})
