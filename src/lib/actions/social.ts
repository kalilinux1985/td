"use server"

import { revalidatePath } from "next/cache"

import { createClient } from "@/lib/supabase/server"

type Result = { error?: string }

async function requireUserId() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()
  return { supabase, userId: data.user?.id }
}

export async function createPost(body: string, title?: string, imagePath?: string): Promise<Result> {
  const text = body.trim()
  if (!text || text.length > 5000) return { error: "Posts need between 1 and 5000 characters." }
  if (title && title.length > 200) return { error: "Titles can be at most 200 characters." }

  const { supabase, userId } = await requireUserId()
  if (!userId) return { error: "Sign in to post." }
  // Only accept an image from the author's own folder in post-images.
  const ownImage = imagePath?.startsWith(`${userId}/`) && /^[A-Za-z0-9_-]+\/[A-Za-z0-9_.-]+$/.test(imagePath) && !imagePath.includes("..")
  if (imagePath && !ownImage) return { error: "That image can't be attached." }

  const { error } = await supabase.from("posts").insert({
    author_id: userId,
    body: text,
    title: title?.trim() || null,
    image_path: imagePath ?? null,
  })
  if (error) return { error: "Couldn't publish your post. Try again." }

  revalidatePath("/")
  return {}
}

export async function togglePostLike(postId: string, like: boolean): Promise<Result> {
  const { supabase, userId } = await requireUserId()
  if (!userId) return { error: "Sign in to like posts." }

  const { error } = like
    ? await supabase.from("post_likes").insert({ post_id: postId, user_id: userId })
    : await supabase.from("post_likes").delete().eq("post_id", postId).eq("user_id", userId)
  if (error) return { error: "Couldn't update your like." }

  revalidatePath("/")
  revalidatePath(`/posts/${postId}`)
  return {}
}

export async function addComment(postId: string, body: string, parentId?: string): Promise<Result> {
  const text = body.trim()
  if (!text || text.length > 2000) return { error: "Comments need between 1 and 2000 characters." }

  const { supabase, userId } = await requireUserId()
  if (!userId) return { error: "Sign in to comment." }

  const { error } = await supabase.from("comments").insert({
    post_id: postId,
    author_id: userId,
    body: text,
    parent_id: parentId ?? null,
  })
  if (error) return { error: "Couldn't post your comment. Try again." }

  revalidatePath("/")
  revalidatePath(`/posts/${postId}`)
  return {}
}
