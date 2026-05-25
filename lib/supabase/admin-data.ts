import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"
import type { SupabaseClient } from "@supabase/supabase-js"

export type AdminDataClient = {
  client: SupabaseClient
  canBypassRls: boolean
}

export async function createAdminDataClient(): Promise<AdminDataClient | null> {
  const adminClient = createAdminClient()

  if (adminClient) {
    return { client: adminClient, canBypassRls: true }
  }

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return null
  }

  const client = await createClient()
  return { client, canBypassRls: false }
}

export const SERVICE_ROLE_REQUIRED_MESSAGE =
  "SUPABASE_SERVICE_ROLE_KEY is not configured. Add it to .env (from Supabase Dashboard → Project Settings → API) to create, update, or delete records."
