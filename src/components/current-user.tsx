"use client"

import { createContext, useContext } from "react"

import type { CurrentProfile } from "@/lib/social"

const CurrentUserContext = createContext<CurrentProfile | null>(null)

/** Provides the signed-in profile to client components below the app layout. */
export function CurrentUserProvider({ value, children }: { value: CurrentProfile | null; children: React.ReactNode }) {
  return <CurrentUserContext.Provider value={value}>{children}</CurrentUserContext.Provider>
}

export function useCurrentUser() {
  return useContext(CurrentUserContext)
}
