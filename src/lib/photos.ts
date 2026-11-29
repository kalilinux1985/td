import "server-only"

import { createClient } from "@/lib/supabase/server"

export type Photo = { path: string; url: string }

/** The signed-in user's private album photos, newest first, with short-lived signed URLs. */
export async function getPhotos(limit = 100): Promise<Photo[]> {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  if (!auth.user) return []
  const userId = auth.user.id

  const { data: files, error } = await supabase.storage.from("photos").list(userId, {
    limit,
    sortBy: { column: "created_at", order: "desc" },
  })
  if (error) throw error

  const paths = (files ?? []).filter((f) => f.id).map((f) => `${userId}/${f.name}`)
  if (!paths.length) return []

  const { data: signed, error: signError } = await supabase.storage.from("photos").createSignedUrls(paths, 60 * 60)
  if (signError) throw signError

  return (signed ?? []).flatMap((s) => (s.path && s.signedUrl ? [{ path: s.path, url: s.signedUrl }] : []))
}
