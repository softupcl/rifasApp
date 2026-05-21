import { createClient } from '@supabase/supabase-js'

/**
 * Creates a Supabase client with service_role bypass RLS, only to be used server-side in API routes.
 */
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}