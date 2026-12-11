import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let cachedClient: SupabaseClient | null = null
let cachedSignature = ''

export function getSupabaseClient(): SupabaseClient | null {
  const config = useRuntimeConfig()
  const url = (config.supabaseUrl || '').trim()
  const key = (config.supabaseKey || '').trim()

  if (!url || !key) {
    return null
  }

  const sig = `${url}::${key}`
  if (!cachedClient || cachedSignature !== sig) {
    cachedClient = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false }
    })
    cachedSignature = sig
  }

  return cachedClient
}

export function isSupabaseConfigured(): boolean {
  const config = useRuntimeConfig()
  return Boolean((config.supabaseUrl || '').trim() && (config.supabaseKey || '').trim())
}
