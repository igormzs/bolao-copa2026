import { createClient } from '@supabase/supabase-js'

// Cliente com service role key — apenas para uso server-side (API routes, Server Actions)
// NUNCA expor ao browser
export function createServerClient() {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !key) {
    throw new Error('SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são obrigatórios')
  }

  return createClient(url, key, {
    auth: { persistSession: false },
  })
}
