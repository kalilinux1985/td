import { env } from "@/lib/env"

export type PublicBucket = "avatars" | "covers" | "post-images"

/** Public URL for an object in a public bucket. Paths look like "<user id>/<file name>". */
export function publicObjectUrl(bucket: PublicBucket, path: string) {
  const encoded = path.split("/").map(encodeURIComponent).join("/")
  return `${env.supabaseUrl}/storage/v1/object/public/${bucket}/${encoded}`
}
