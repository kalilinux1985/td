"use server"

import { revalidatePath } from "next/cache"

import { createClient } from "@/lib/supabase/server"

type Result = { error?: string }

/** Object paths are "<user id>/<file>". Only accept paths in the caller's own folder. */
function isOwnPath(path: string, userId: string) {
  return path.startsWith(`${userId}/`) && /^[A-Za-z0-9_-]+\/[A-Za-z0-9_.-]+$/.test(path) && !path.includes("..")
}

async function requireUser() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()
  return { supabase, userId: data.user?.id }
}

export async function setAvatar(path: string): Promise<Result> {
  const { supabase, userId } = await requireUser()
  if (!userId) return { error: "Sign in to change your photo." }
  if (!isOwnPath(path, userId)) return { error: "That image can't be used as your photo." }

  const { error } = await supabase.from("profiles").update({ avatar_path: path }).eq("id", userId)
  if (error) return { error: "Couldn't save your photo." }
  revalidatePath("/", "layout")
  return {}
}

export async function setCover(path: string): Promise<Result> {
  const { supabase, userId } = await requireUser()
  if (!userId) return { error: "Sign in to change your cover." }
  if (!isOwnPath(path, userId)) return { error: "That image can't be used as your cover." }

  const { error } = await supabase.from("profiles").update({ cover_path: path }).eq("id", userId)
  if (error) return { error: "Couldn't save your cover." }
  revalidatePath("/profile", "layout")
  return {}
}

export async function deletePhoto(path: string): Promise<Result> {
  const { supabase, userId } = await requireUser()
  if (!userId) return { error: "Sign in to manage photos." }
  if (!isOwnPath(path, userId)) return { error: "That photo can't be deleted here." }

  const { error } = await supabase.storage.from("photos").remove([path])
  if (error) return { error: "Couldn't delete that photo." }
  revalidatePath("/albums")
  return {}
}
