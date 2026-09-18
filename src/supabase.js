import { createClient } from '@supabase/supabase-js'

function cleanEnvValue(val) {
  if (!val) return ''
  let v = String(val).trim()
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    v = v.slice(1, -1).trim()
  }
  return v
}

const rawUrl = import.meta.env.VITE_SUPABASE_URL || ''
const rawKey = import.meta.env.VITE_SUPABASE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || ''

const supabaseUrl = cleanEnvValue(rawUrl) || 'https://placeholder.supabase.co'
const supabaseKey = cleanEnvValue(rawKey) || 'placeholder-anon-key'

export const isSupabaseConfigured = Boolean(
  cleanEnvValue(rawUrl) &&
  cleanEnvValue(rawKey) &&
  !cleanEnvValue(rawUrl).includes('placeholder')
)

export const supabase = createClient(supabaseUrl, supabaseKey)