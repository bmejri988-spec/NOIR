import { createServerClient } from "@supabase/ssr"

const noopCookies = {
  getAll() {
    return []
  },
  setAll() {
    return undefined
  },
}

export function createAdminClient() {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return null
  }

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    {
      cookies: noopCookies,
    },
  )
}