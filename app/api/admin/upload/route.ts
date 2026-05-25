import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import {
  SERVICE_ROLE_REQUIRED_MESSAGE,
} from "@/lib/supabase/admin-data"
import { uploadProductImage } from "@/lib/supabase/product-images"

export async function POST(request: NextRequest) {
  try {
    const adminClient = createAdminClient()

    if (!adminClient) {
      return NextResponse.json(
        { error: SERVICE_ROLE_REQUIRED_MESSAGE },
        { status: 503 },
      )
    }

    const formData = await request.formData()
    const file = formData.get("file")
    const slug = formData.get("slug")

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided." },
        { status: 400 },
      )
    }

    if (typeof slug !== "string" || !slug.trim()) {
      return NextResponse.json(
        { error: "Product slug is required for image upload." },
        { status: 400 },
      )
    }

    const result = await uploadProductImage(adminClient, file, slug.trim())

    if (result.error || !result.publicUrl) {
      return NextResponse.json(
        { error: result.error ?? "Failed to upload image." },
        { status: 500 },
      )
    }

    return NextResponse.json({
      publicUrl: result.publicUrl,
      path: result.path,
    })
  } catch {
    return NextResponse.json(
      { error: "Failed to upload image." },
      { status: 500 },
    )
  }
}
