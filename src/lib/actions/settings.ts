"use server"

import { revalidatePath } from "next/cache"

import type { Preferences } from "@/lib/settings"
import { createClient } from "@/lib/supabase/server"

export type SettingsResult = { error?: string; saved?: string[] }

const USERNAME_PATTERN = /^[a-z0-9_]{3,30}$/

function text(formData: FormData, name: string) {
  const value = formData.get(name)
  return typeof value === "string" ? value.trim() : ""
}

/**
 * One action for every settings panel. Each panel's form sends only its own fields:
 * - profile fields (first-name, last-name, username, phone, birthday, overview)
 * - password fields (current-password, new-password, confirm-password)
 * - switches (named in the hidden "switches" inputs) and radio or text choices (named "pref.<key>")
 */
export async function saveSettings(formData: FormData): Promise<SettingsResult> {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  const user = auth.user
  if (!user) return { error: "Sign in to change settings." }

  const saved: string[] = []

  // Profile details
  if (formData.has("first-name") || formData.has("username")) {
    const fullName = [text(formData, "first-name"), text(formData, "last-name")].filter(Boolean).join(" ")
    const username = text(formData, "username").replace(/^@/, "").toLowerCase()
    const birthday = text(formData, "birthday")
    const bio = text(formData, "overview")
    const phone = text(formData, "phone")

    if (!USERNAME_PATTERN.test(username)) {
      return { error: "Username must be 3-30 characters: lowercase letters, numbers or underscores." }
    }
    if (fullName.length > 120) return { error: "Names can be at most 120 characters." }
    if (bio.length > 300) return { error: "Overview can be at most 300 characters." }
    if (birthday && !/^\d{4}-\d{2}-\d{2}$/.test(birthday)) return { error: "Birthday must be a valid date." }

    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName, username, phone, bio, birthday: birthday || null })
      .eq("id", user.id)
    if (error) {
      if (error.code === "23505") return { error: "That username is already taken." }
      return { error: "Couldn't save your profile. Try again." }
    }
    saved.push("Profile")
  }

  // Password change: needs the current password, which is checked by signing in again.
  const newPassword = String(formData.get("new-password") ?? "")
  if (newPassword) {
    const current = String(formData.get("current-password") ?? "")
    const confirm = String(formData.get("confirm-password") ?? "")
    if (newPassword.length < 8 || !/\d/.test(newPassword) || !/[^A-Za-z0-9]/.test(newPassword)) {
      return { error: "Password needs at least 8 characters, a number and a symbol." }
    }
    if (newPassword !== confirm) return { error: "New passwords do not match." }
    if (!user.email) return { error: "This account has no email address to verify against." }

    const { error: verifyError } = await supabase.auth.signInWithPassword({ email: user.email, password: current })
    if (verifyError) return { error: "Current password is incorrect." }

    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) return { error: "Couldn't update your password." }
    saved.push("Password")
  }

  // Preferences: switches and choices, merged into the stored JSON
  const switches = formData.getAll("switches").map(String)
  const changes: Preferences = {}
  for (const name of switches) changes[name] = formData.has(name)
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("pref.") && typeof value === "string") changes[key.slice(5)] = value
  }

  if (Object.keys(changes).length) {
    const { data: row, error: readError } = await supabase
      .from("user_settings")
      .select("preferences")
      .eq("user_id", user.id)
      .maybeSingle()
    if (readError) return { error: "Couldn't load your settings." }

    const merged = { ...((row?.preferences ?? {}) as Preferences), ...changes }
    const { error } = await supabase
      .from("user_settings")
      .upsert({ user_id: user.id, preferences: merged }, { onConflict: "user_id" })
    if (error) return { error: "Couldn't save your settings. Try again." }
    saved.push("Preferences")
  }

  revalidatePath("/settings")
  revalidatePath("/profile", "layout")
  return { saved }
}
