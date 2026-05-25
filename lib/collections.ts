import { createClient } from "@/lib/supabase/server"
import type { Product } from "@/lib/products"
import { getProducts } from "@/lib/products"

export type Collection = {
	id: string
	name: string
	slug: string
	description: string | null
	image_url: string | null
	cta_text: string | null
}

const fallbackCollections: Collection[] = [
	{
		id: "collection-1",
		name: "New Arrivals",
		slug: "new-arrivals",
		description: "Fresh silhouettes and limited pieces.",
		image_url: "/placeholder.jpg",
		cta_text: "Shop the latest",
	},
	{
		id: "collection-2",
		name: "Core",
		slug: "core",
		description: "Year-round essentials engineered for everyday wear.",
		image_url: "/placeholder.jpg",
		cta_text: "Build your uniform",
	},
]

function normalizeCollections(collections: unknown): Collection[] {
	if (!Array.isArray(collections)) {
		return fallbackCollections
	}

	return collections
		.map((collection) => {
			if (!collection || typeof collection !== "object") {
				return null
			}

			const candidate = collection as Partial<Collection>

			if (!candidate.id || !candidate.name || !candidate.slug) {
				return null
			}

			return {
				id: candidate.id,
				name: candidate.name,
				slug: candidate.slug,
				description: candidate.description ?? null,
				image_url: candidate.image_url ?? null,
				cta_text: candidate.cta_text ?? null,
			}
		})
		.filter((collection): collection is Collection => collection !== null)
}

export async function getCollections() {
	if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
		return fallbackCollections
	}

	try {
		const supabase = await createClient()

		const { data } = await supabase
			.from("collections")
			.select("id, name, slug, description, image_url, cta_text")
			.order("created_at", { ascending: true })

		const normalizedCollections = normalizeCollections(data)

		return normalizedCollections.length > 0
			? normalizedCollections
			: fallbackCollections
	} catch {
		return fallbackCollections
	}
}

export async function getCollectionBySlug(slug: string) {
	const collections = await getCollections()

	return collections.find((collection) => collection.slug === slug) ?? null
}

export async function getProductsForCollection(slug: string): Promise<Product[]> {
	const products = await getProducts()

	if (slug === "new-arrivals") {
		return products.filter((product) => product.is_new)
	}

	return products.filter((product) => {
		const categoryName = product.category?.name
		if (!categoryName) {
			return false
		}

		return categoryName.toLowerCase().replace(/\s+/g, "-") === slug
	})
}
