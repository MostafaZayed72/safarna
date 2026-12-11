import { isSupabaseConfigured } from '../utils/supabase'

export default defineEventHandler(() => {
  return {
    ok: true,
    supabaseConnected: isSupabaseConfigured()
  }
})
