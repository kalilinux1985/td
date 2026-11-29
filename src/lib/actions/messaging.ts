"use server"

import { revalidatePath } from "next/cache"

import { createClient } from "@/lib/supabase/server"

type Result = { error?: string }

async function requireUserId() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()
  return { supabase, userId: data.user?.id }
}

export async function sendMessage(conversationId: string, body: string): Promise<Result> {
  const text = body.trim()
  if (!text || text.length > 2000) return { error: "Messages need between 1 and 2000 characters." }

  const { supabase, userId } = await requireUserId()
  if (!userId) return { error: "Sign in to send messages." }

  const { error } = await supabase
    .from("messages")
    .insert({ conversation_id: conversationId, sender_id: userId, body: text })
  if (error) return { error: "Message not sent. Check that you're still in this chat." }

  await markConversationRead(conversationId)
  revalidatePath("/messaging")
  return {}
}

export async function markConversationRead(conversationId: string): Promise<Result> {
  const { supabase, userId } = await requireUserId()
  if (!userId) return {}
  const { error } = await supabase
    .from("conversation_members")
    .update({ last_read_at: new Date().toISOString() })
    .eq("conversation_id", conversationId)
    .eq("user_id", userId)
  if (error) return { error: "Couldn't mark the chat as read." }
  return {}
}

/** Starts a one-to-one chat with a username, reusing an existing one, and sends the first message. */
export async function startConversation(username: string, body: string): Promise<Result & { id?: string }> {
  const handle = username.trim().replace(/^@/, "").toLowerCase()
  const text = body.trim()
  if (!handle) return { error: "Enter a username." }
  if (!text || text.length > 2000) return { error: "Messages need between 1 and 2000 characters." }

  const { supabase, userId } = await requireUserId()
  if (!userId) return { error: "Sign in to send messages." }

  const { data: other, error: otherError } = await supabase
    .from("profiles")
    .select("id")
    .eq("username", handle)
    .maybeSingle()
  if (otherError) return { error: "Couldn't look up that user." }
  if (!other) return { error: `No user named @${handle}.` }
  if (other.id === userId) return { error: "You can't start a chat with yourself." }

  // Reuse an existing direct chat between the two users if there is one.
  const [{ data: mine }, { data: theirs }] = await Promise.all([
    supabase.from("conversation_members").select("conversation_id").eq("user_id", userId),
    supabase.from("conversation_members").select("conversation_id").eq("user_id", other.id),
  ])
  const shared = (mine ?? []).map((m) => m.conversation_id).filter((id) => (theirs ?? []).some((t) => t.conversation_id === id))
  let conversationId: string | undefined

  if (shared.length) {
    const { data: rosters } = await supabase.from("conversation_members").select("conversation_id").in("conversation_id", shared)
    const sizes = new Map<string, number>()
    for (const row of rosters ?? []) sizes.set(row.conversation_id, (sizes.get(row.conversation_id) ?? 0) + 1)
    conversationId = shared.find((id) => sizes.get(id) === 2)
  }

  if (!conversationId) {
    const { data: created, error: createError } = await supabase
      .from("conversations")
      .insert({ created_by: userId })
      .select("id")
      .single()
    if (createError || !created) return { error: "Couldn't start the chat." }
    conversationId = created.id

    const { error: memberError } = await supabase.from("conversation_members").insert([
      { conversation_id: conversationId, user_id: userId },
      { conversation_id: conversationId, user_id: other.id },
    ])
    if (memberError) return { error: "Couldn't add both people to the chat." }
  }

  const sent = await sendMessage(conversationId, text)
  if (sent.error) return sent
  return { id: conversationId }
}
