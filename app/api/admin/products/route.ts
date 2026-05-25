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
      .from("products")
      .select(productSelect)
      .order("created_at", { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ products: data ?? [] })
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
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

    if (!name || !slug || price === undefined || price === null) {
      return NextResponse.json(
        { error: "Missing required fields: name, slug, price" },
        { status: 400 },
      )
    }

    if (!image_url) {
      return NextResponse.json(
        { error: "Product image is required." },
        { status: 400 },
      )
    }

    const { data, error } = await dataClient.client
      .from("products")
      .insert({
        name,
        slug,
        description: description || null,
        price: Number(price),
        original_price: original_price ? Number(original_price) : null,
        image_url: image_url || null,
        is_new: Boolean(is_new),
        category_id: category_id || null,
      })
      .select(productSelect)
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ product: data }, { status: 201 })
  } catch {
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 },
    )
  }
}
