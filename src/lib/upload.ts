import { createClient } from "@/lib/supabase/client"

export type ImageBucket = "avatars" | "covers" | "post-images" | "photos"

const MB = 1024 * 1024
const limits: Record<ImageBucket, { bytes: number; types: string[] }> = {
  avatars: { bytes: 2 * MB, types: ["image/png", "image/jpeg", "image/webp", "image/gif"] },
  covers: { bytes: 5 * MB, types: ["image/png", "image/jpeg", "image/webp"] },
  "post-images": { bytes: 5 * MB, types: ["image/png", "image/jpeg", "image/webp", "image/gif"] },
  photos: { bytes: 10 * MB, types: ["image/png", "image/jpeg", "image/webp", "image/gif"] },
}

const extensions: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
}

/**
 * Uploads an image straight from the browser into the user's folder in a bucket
 * and returns the object path. The server action then stores that path.
 */
export async function uploadImage(bucket: ImageBucket, file: File): Promise<string> {
  const rule = limits[bucket]
  if (!rule.types.includes(file.type)) {
    throw new Error("Choose a PNG, JPG, WebP or GIF image.")
  }
  if (file.size > rule.bytes) {
    throw new Error(`That image is larger than ${rule.bytes / MB} MB.`)
  }

  const supabase = createClient()
  const { data: auth } = await supabase.auth.getUser()
  if (!auth.user) throw new Error("Sign in to upload images.")

  const path = `${auth.user.id}/${crypto.randomUUID()}.${extensions[file.type]}`
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    contentType: file.type,
    cacheControl: "3600",
  })
  if (error) throw new Error("Upload failed. Try again.")
  return path
}

/**
 * Copies a private photo into a public bucket (for a profile picture or cover) and returns the new path.
 * The original stays in the private album.
 */
export async function promotePhoto(path: string, target: "avatars" | "covers"): Promise<string> {
  const supabase = createClient()
  const { data: blob, error } = await supabase.storage.from("photos").download(path)
  if (error || !blob) throw new Error("Couldn't read that photo.")
  const file = new File([blob], path.split("/").pop() ?? "photo", { type: blob.type })
  return uploadImage(target, file)
}
