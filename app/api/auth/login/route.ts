import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getDestinationForEmail } from "@/lib/admin"

export async function POST(request: Request) {
  const { email, password } = (await request.json()) as {
    email?: string
    password?: string
  }

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required." },
      { status: 400 },
    )
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 401 })
  }

  return NextResponse.json({
    redirectTo: getDestinationForEmail(data.user?.email),
  })
}