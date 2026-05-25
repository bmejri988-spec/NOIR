import { NextResponse } from "next/server"
import { createAdminDataClient } from "@/lib/supabase/admin-data"

export async function GET() {
  try {
    const dataClient = await createAdminDataClient()

    if (!dataClient) {
      return NextResponse.json(
        { error: "Supabase is not configured" },
        { status: 500 },
      )
    }

    const { data, error } = await dataClient.client
      .from("categories")
      .select("id, name, slug")
      .order("name", { ascending: true })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ categories: data ?? [] })
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 },
    )
  }
}
