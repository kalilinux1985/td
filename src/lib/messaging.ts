import "server-only"

import type { ChatMessage, Conversation } from "@/lib/data"
import { timeAgo } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"
import { getCurrentUserId, toUser } from "@/lib/social"

type ProfileLite = {
  id: string
  username: string
  full_name: string
  title: string
  avatar_path: string | null
}

type RosterRow = { conversation_id: string; user_id: string; profiles: ProfileLite }

const clock = (iso: string) => new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })

/** Chats the signed-in user belongs to, newest activity first. Messages are loaded per chat. */
export async function getConversations(): Promise<Conversation[]> {
  const me = await getCurrentUserId()
  if (!me) return []
  const supabase = await createClient()

  const { data: memberships, error: memberError } = await supabase
    .from("conversation_members")
    .select("conversation_id, last_read_at")
    .eq("user_id", me)
  if (memberError) throw memberError
  if (!memberships?.length) return []

  const ids = memberships.map((m) => m.conversation_id)
  const readAt = new Map(memberships.map((m) => [m.conversation_id, m.last_read_at]))

  const [{ data: convs, error: convError }, { data: roster, error: rosterError }, { data: recent, error: recentError }] =
    await Promise.all([
      supabase.from("conversations").select("id, title").in("id", ids),
      supabase
        .from("conversation_members")
        .select("conversation_id, user_id, profiles(id, username, full_name, title, avatar_path)")
        .in("conversation_id", ids),
      // Recent messages across all chats; the first one per chat is its preview.
      supabase
        .from("messages")
        .select("conversation_id, body, created_at, sender_id")
        .in("conversation_id", ids)
        .order("created_at", { ascending: false })
        .limit(500),
    ])
  if (convError) throw convError
  if (rosterError) throw rosterError
  if (recentError) throw recentError

  const rosterRows = (roster ?? []) as unknown as RosterRow[]
  const latest = new Map<string, (typeof recent extends (infer T)[] | null ? T : never)>()
  for (const message of recent ?? []) {
    if (!latest.has(message.conversation_id)) latest.set(message.conversation_id, message)
  }

  const activity = new Map<string, string>()
  const chats = (convs ?? []).map((conv): Conversation => {
    const others = rosterRows
      .filter((r) => r.conversation_id === conv.id && r.user_id !== me)
      .map((r) => toUser(r.profiles))
    const last = latest.get(conv.id)
    const lastRead = readAt.get(conv.id)
    const name = conv.title || others.map((u) => u.name).join(", ") || "Just you"
    const unread = Boolean(last && last.sender_id !== me && (!lastRead || last.created_at > lastRead))
    return {
      id: conv.id,
      name,
      avatars: others.map((u) => u.avatar).filter((a): a is string => Boolean(a)),
      status: others.length === 1 ? `@${rosterRows.find((r) => r.user_id === others[0].id)?.profiles.username ?? ""}` : `${others.length + 1} people`,
      preview: last ? (last.sender_id === me ? `You: ${last.body}` : last.body) : "No messages yet",
      time: last ? timeAgo(last.created_at) : "",
      unread,
      messages: [],
    }
  })
  for (const conv of convs ?? []) activity.set(conv.id, latest.get(conv.id)?.created_at ?? "")

  return chats.sort((a, b) => ((activity.get(a.id) ?? "") < (activity.get(b.id) ?? "") ? 1 : -1))
}

/** Messages for one chat, oldest first. Returns null when the user isn't a member. */
export async function getThreadMessages(conversationId: string): Promise<ChatMessage[] | null> {
  const me = await getCurrentUserId()
  if (!me) return null
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("messages")
    .select("id, body, created_at, sender_id")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true })
    .limit(200)
  if (error) throw error
  if (!data) return null
  return data.map((m) => ({
    id: m.id,
    fromMe: m.sender_id === me,
    text: m.body,
    time: clock(m.created_at),
  }))
}
