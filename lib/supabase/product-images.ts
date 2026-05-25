import type { SupabaseClient } from "@supabase/supabase-js"

export const PRODUCT_IMAGES_BUCKET = "products"

const MAX_BYTES = 5 * 1024 * 1024
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
])

const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
}

export function validateProductImageFile(file: File) {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return "Only JPEG, PNG, WebP, and GIF images are allowed."
  }

  if (file.size > MAX_BYTES) {
    return "Image must be 5 MB or smaller."
  }

  return null
}

function sanitizePathSegment(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
}

export function buildProductImagePath(slug: string, mimeType: string) {
  const extension = EXT_BY_MIME[mimeType] ?? "jpg"
  const base = sanitizePathSegment(slug) || "product"
  return `${base}-${Date.now()}.${extension}`
}

function isBucketAlreadyExistsError(message: string) {
  const lower = message.toLowerCase()
  return lower.includes("already exists") || lower.includes("duplicate")
}

export async function ensureProductImagesBucket(client: SupabaseClient) {
  const { data: buckets, error: listError } = await client.storage.listBuckets()

  if (listError) {
    return listError.message
  }

  const exists = buckets?.some(
    (bucket) =>
      bucket.id === PRODUCT_IMAGES_BUCKET ||
      bucket.name === PRODUCT_IMAGES_BUCKET,
  )

  if (exists) {
    return null
  }

  const { error: createError } = await client.storage.createBucket(
    PRODUCT_IMAGES_BUCKET,
    {
      public: true,
      fileSizeLimit: MAX_BYTES,
      allowedMimeTypes: Array.from(ALLOWED_MIME_TYPES),
    },
  )

  if (createError && !isBucketAlreadyExistsError(createError.message)) {
    return createError.message
  }

  return null
}

export async function uploadProductImage(
  client: SupabaseClient,
  file: File,
  slug: string,
) {
  const validationError = validateProductImageFile(file)
  if (validationError) {
    return { error: validationError, publicUrl: null, path: null }
  }

  const bucketError = await ensureProductImagesBucket(client)
  if (bucketError) {
    return {
      error: `Could not prepare storage bucket "${PRODUCT_IMAGES_BUCKET}": ${bucketError}`,
      publicUrl: null,
      path: null,
    }
  }

  const path = buildProductImagePath(slug, file.type)
  const buffer = Buffer.from(await file.arrayBuffer())

  const { error: uploadError } = await client.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .upload(path, buffer, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: false,
    })

  if (uploadError) {
    const message = uploadError.message.toLowerCase().includes("bucket not found")
      ? `Storage bucket "${PRODUCT_IMAGES_BUCKET}" is missing. Ensure SUPABASE_SERVICE_ROLE_KEY is set, then try again.`
      : uploadError.message

    return { error: message, publicUrl: null, path: null }
  }

  const { data } = client.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .getPublicUrl(path)

  return { error: null, publicUrl: data.publicUrl, path }
}
