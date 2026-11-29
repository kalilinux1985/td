import "server-only"

import type { Comment, Post, Reply, User } from "@/lib/data"
import type { Tables } from "@/lib/database.types"
import { timeAgo } from "@/lib/format"
import { publicObjectUrl } from "@/lib/storage"
import { createClient } from "@/lib/supabase/server"

type ProfileLite = Pick<Tables<"profiles">, "id" | "username" | "full_name" | "title" | "avatar_path">

export function toUser(profile: ProfileLite): User {
  return {
    id: profile.id,
    name: profile.full_name || profile.username,
    title: profile.title,
    avatar: profile.avatar_path ? publicObjectUrl("avatars", profile.avatar_path) : undefined,
  }
}

const postSelect = `
  id, title, body, image_path, tags, created_at,
  author:profiles!posts_author_id_fkey(id, username, full_name, title, avatar_path),
  post_likes(user_id),
  comments(id)
`

const commentSelect = `
  id, body, created_at, parent_id, post_id,
  author:profiles!comments_author_id_fkey(id, username, full_name, title, avatar_path)
`

type CommentRow = {
  id: string
  body: string
  created_at: string
  parent_id: string | null
  post_id: string
  author: ProfileLite
}

function groupComments(rows: CommentRow[]): Comment[] {
  const toReply = (row: CommentRow): Reply => ({
    id: row.id,
    author: toUser(row.author),
    time: timeAgo(row.created_at),
    text: row.body,
    likes: 0,
  })
  const roots = rows.filter((r) => !r.parent_id)
  return roots.map((root) => ({
    ...toReply(root),
    replies: rows.filter((r) => r.parent_id === root.id).map(toReply),
  }))
}

/** Loads comments for many posts in one query and groups them by post. */
async function commentsByPost(postIds: string[]) {
  const map = new Map<string, Comment[]>()
  if (!postIds.length) return map
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("comments")
    .select(commentSelect)
    .in("post_id", postIds)
    .order("created_at", { ascending: true })
  if (error) throw error
  const rows = (data ?? []) as unknown as CommentRow[]
  for (const id of postIds) {
    map.set(id, groupComments(rows.filter((r) => r.post_id === id)))
  }
  return map
}

type PostRow = {
  id: string
  title: string | null
  body: string
  image_path: string | null
  tags: string[]
  created_at: string
  author: ProfileLite
  post_likes: { user_id: string }[]
  comments: { id: string }[]
}

function toPost(row: PostRow, me: string | undefined, commentList: Comment[]): Post & { likedByMe: boolean } {
  return {
    id: row.id,
    author: toUser(row.author),
    time: timeAgo(row.created_at),
    title: row.title ?? undefined,
    text: row.body,
    image: row.image_path ? publicObjectUrl("post-images", row.image_path) : undefined,
    tags: row.tags,
    likes: row.post_likes.length,
    likedByMe: me ? row.post_likes.some((l) => l.user_id === me) : false,
    comments: row.comments.length,
    shares: 0,
    commentList,
  }
}

export async function getCurrentUserId() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()
  return data.user?.id
}

export type CurrentProfile = User & { username: string; bio: string; location: string; coverPath: string | null }

export async function getCurrentProfile(): Promise<CurrentProfile | null> {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  if (!auth.user) return null
  const { data, error } = await supabase
    .from("profiles")
    .select("id, username, full_name, title, avatar_path, bio, location, cover_path")
    .eq("id", auth.user.id)
    .single()
  if (error) throw error
  return {
    ...toUser(data),
    username: data.username,
    bio: data.bio,
    location: data.location,
    coverPath: data.cover_path,
  }
}

export async function getFeed({ limit = 20, authorId }: { limit?: number; authorId?: string } = {}): Promise<Post[]> {
  const supabase = await createClient()
  const me = await getCurrentUserId()
  let query = supabase.from("posts").select(postSelect)
  if (authorId) query = query.eq("author_id", authorId)
  const { data, error } = await query.order("created_at", { ascending: false }).limit(limit)
  if (error) throw error
  const rows = (data ?? []) as unknown as PostRow[]
  const comments = await commentsByPost(rows.map((r) => r.id))
  return rows.map((row) => toPost(row, me, comments.get(row.id) ?? []))
}

export async function getPost(id: string): Promise<(Post & { likedByMe: boolean }) | null> {
  const supabase = await createClient()
  const me = await getCurrentUserId()
  const { data, error } = await supabase.from("posts").select(postSelect).eq("id", id).maybeSingle()
  if (error) throw error
  if (!data) return null
  const comments = await commentsByPost([id])
  return toPost(data as unknown as PostRow, me, comments.get(id) ?? [])
}
