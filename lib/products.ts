import { createClient } from "@/lib/supabase/server"

export type ProductCategory = {
  name: string
}

export type Product = {
  id: string
  name: string
  slug: string
  price: number
  original_price: number | null
  image_url: string | null
  is_new: boolean
  category: ProductCategory | null
}

const fallbackProducts: Product[] = [
  {
    id: "fallback-1",
    name: "Astra Oversized Tee",
    slug: "astra-oversized-tee",
    price: 68,
    original_price: 82,
    image_url: "/placeholder.jpg",
    is_new: true,
    category: { name: "Tees" },
  },
  {
    id: "fallback-2",
    name: "Monolith Cargo Pant",
    slug: "monolith-cargo-pant",
    price: 124,
    original_price: null,
    image_url: "/placeholder.jpg",
    is_new: false,
    category: { name: "Bottoms" },
  },
  {
    id: "fallback-3",
    name: "Signal Knit Hoodie",
    slug: "signal-knit-hoodie",
    price: 142,
    original_price: 168,
    image_url: "/placeholder.jpg",
    is_new: true,
    category: { name: "Outerwear" },
  },
  {
    id: "fallback-4",
    name: "Axis Coach Jacket",
    slug: "axis-coach-jacket",
    price: 156,
    original_price: null,
    image_url: "/placeholder.jpg",
    is_new: false,
    category: { name: "Outerwear" },
  },
  {
    id: "fallback-5",
    name: "Frame Utility Cap",
    slug: "frame-utility-cap",
    price: 42,
    original_price: null,
    image_url: "/placeholder.jpg",
    is_new: false,
    category: { name: "Accessories" },
  },
  {
    id: "fallback-6",
    name: "Vector Canvas Tote",
    slug: "vector-canvas-tote",
    price: 54,
    original_price: null,
    image_url: "/placeholder.jpg",
    is_new: true,
    category: { name: "Accessories" },
  },
]

function normalizeProducts(products: unknown): Product[] {
  if (!Array.isArray(products)) {
    return fallbackProducts
  }

  return products
    .map((product) => {
      if (!product || typeof product !== "object") {
        return null
      }

      const candidate = product as Partial<Product> & {
        category?: ProductCategory | null
      }

      if (!candidate.id || !candidate.name || !candidate.slug) {
        return null
      }

      return {
        id: candidate.id,
        name: candidate.name,
        slug: candidate.slug,
        price: Number(candidate.price ?? 0),
        original_price:
          candidate.original_price === null || candidate.original_price === undefined
            ? null
            : Number(candidate.original_price),
        image_url: candidate.image_url ?? null,
        is_new: Boolean(candidate.is_new),
        category: candidate.category ?? null,
      }
    })
    .filter((product): product is Product => product !== null)
}

export async function getProducts() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return fallbackProducts
  }

  try {
    const supabase = await createClient()

    const { data } = await supabase
      .from("products")
      .select(
        `
          id,
          name,
          slug,
          price,
          original_price,
          image_url,
          is_new,
          category:categories(name)
        `,
      )
      .order("created_at", { ascending: false })
      .limit(48)

    const normalizedProducts = normalizeProducts(data)

    return normalizedProducts.length > 0 ? normalizedProducts : fallbackProducts
  } catch {
    return fallbackProducts
  }
}

export async function getProductBySlug(slug: string) {
  const products = await getProducts()

  return products.find((product) => product.slug === slug) ?? null
}

export async function getNewArrivals(limit = 12) {
  const products = await getProducts()

  return products.filter((product) => product.is_new).slice(0, limit)
}
