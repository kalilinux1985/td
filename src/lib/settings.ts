import "server-only"

import { createClient } from "@/lib/supabase/server"

export type Preferences = Record<string, string | boolean>

export type AccountSettings = {
  email: string
  profile: {
    fullName: string
    username: string
    phone: string
    birthday: string
    bio: string
    avatarPath: string | null
    coverPath: string | null
    location: string
    title: string
  }
  preferences: Preferences
}

export async function getAccountSettings(): Promise<AccountSettings | null> {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  const user = auth.user
  if (!user) return null

  const [{ data: profile, error: profileError }, { data: settings, error: settingsError }] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, username, phone, birthday, bio, avatar_path, cover_path, location, title")
      .eq("id", user.id)
      .single(),
    supabase.from("user_settings").select("preferences").eq("user_id", user.id).maybeSingle(),
  ])
  if (profileError) throw profileError
  if (settingsError) throw settingsError

  return {
    email: user.email ?? "",
    profile: {
      fullName: profile.full_name,
      username: profile.username,
      phone: profile.phone,
      birthday: profile.birthday ?? "",
      bio: profile.bio,
      avatarPath: profile.avatar_path,
      coverPath: profile.cover_path,
      location: profile.location,
      title: profile.title,
    },
    preferences: (settings?.preferences ?? {}) as Preferences,
  }
}
