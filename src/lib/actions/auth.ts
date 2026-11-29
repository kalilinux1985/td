"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { createClient } from "@/lib/supabase/server"

export type AuthState = { error?: string; message?: string } | undefined

const USERNAME_PATTERN = /^[a-z0-9_]{3,30}$/

function text(formData: FormData, name: string) {
  const value = formData.get(name)
  return typeof value === "string" ? value.trim() : ""
}

// Only allow relative in-app redirects, never an external URL.
function safeNext(value: string) {
  return value.startsWith("/") && !value.startsWith("//") ? value : "/"
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const username = text(formData, "username").toLowerCase()
  const email = text(formData, "email")
  const password = String(formData.get("password") ?? "")
  const confirm = String(formData.get("confirm") ?? "")

  if (!USERNAME_PATTERN.test(username)) {
    return { error: "Username must be 3-30 characters: lowercase letters, numbers or underscores." }
  }
  if (password.length < 8 || !/\d/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
    return { error: "Password needs at least 8 characters, a number and a symbol." }
  }
  if (password !== confirm) return { error: "Passwords do not match." }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { username } },
  })
  if (error) return { error: error.message }

  // With email confirmation on, there is no session until the link is opened.
  if (!data.session) return { message: "Check your email to confirm your account, then sign in." }

  revalidatePath("/", "layout")
  redirect("/")
}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = text(formData, "email")
  const password = String(formData.get("password") ?? "")
  const next = safeNext(text(formData, "next"))

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) return { error: "Email or password is incorrect." }

  revalidatePath("/", "layout")
  redirect(next)
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath("/", "layout")
  redirect("/sign-in")
}

export async function requestPasswordReset(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = text(formData, "email")
  const supabase = await createClient()
  // Always show the same message so the form can't be used to find which emails have accounts.
  await supabase.auth.resetPasswordForEmail(email)
  return { message: "If an account exists for that email, a reset link is on its way." }
}
