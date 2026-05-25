import { NextRequest, NextResponse } from "next/server"
import {
  createAdminDataClient,
  SERVICE_ROLE_REQUIRED_MESSAGE,
} from "@/lib/supabase/admin-data"

const productSelect = `
  id,
  name,
  slug,
  price,
  original_price,
  image_url,
  is_new,
  category_id,
  category:categories(name)
`

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const dataClient = await createAdminDataClient()

    if (!dataClient) {
      return NextResponse.json(
        { error: "Supabase is not configured" },
        { status: 500 },
      )
    }

    if (!dataClient.canBypassRls) {
      return NextResponse.json(
        { error: SERVICE_ROLE_REQUIRED_MESSAGE },
        { status: 503 },
      )
    }

    const body = await request.json()
    const {
      name,
      slug,
      price,
      original_price,
      image_url,
      is_new,
      category_id,
      description,
    } = body

    const { data, error } = await dataClient.client
      .from("products")
      .update({
        name,
        slug,
        description: description ?? undefined,
        price: Number(price),
        original_price: original_price ? Number(original_price) : null,
        image_url: image_url || null,
        is_new: Boolean(is_new),
        category_id: category_id || null,
      })
      .eq("id", id)
      .select(productSelect)
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ product: data })
  } catch {
    return NextResponse.json(
      { error: "Failed to update product" },
      { status: 500 },
    )
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const dataClient = await createAdminDataClient()

    if (!dataClient) {
      return NextResponse.json(
        { error: "Supabase is not configured" },
        { status: 500 },
      )
    }

    if (!dataClient.canBypassRls) {
      return NextResponse.json(
        { error: SERVICE_ROLE_REQUIRED_MESSAGE },
        { status: 503 },
      )
    }

    const { error } = await dataClient.client.from("products").delete().eq("id", id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json(
      { error: "Failed to delete product" },
      { status: 500 },
    )
  }
}
