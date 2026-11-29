"use client"

import Image from "next/image"
import Link from "next/link"
import { useState, useSyncExternalStore } from "react"

import { Button } from "@/components/ui/button"

const KEY = "cookie-consent"

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange)
  return () => window.removeEventListener("storage", onChange)
}

function readConsent() {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

export function CookieBanner() {
  // "pending" on the server so the banner only appears after hydration.
  const stored = useSyncExternalStore(subscribe, readConsent, () => "pending")
  const [dismissed, setDismissed] = useState(false)
  const visible = stored === null && !dismissed

  const choose = (value: "accepted" | "declined") => {
    try {
      localStorage.setItem(KEY, value)
    } catch {
      // Storage can be unavailable (private mode); just hide the banner.
    }
    setDismissed(true)
  }

  if (!visible) return null

  return (
    <div className="fixed bottom-4 left-4 z-40 max-w-sm rounded-xl border bg-popover p-4 shadow-lg">
      <div className="flex gap-3">
        <Image src="/images/cookie.svg" alt="" width={40} height={40} />
        <p className="text-sm text-muted-foreground">
          This website stores cookies on your computer. To find out more about the cookies we use, see our{" "}
          <Link href="/privacy-and-terms" className="text-primary hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
      <div className="mt-3 flex justify-end gap-2">
        <Button size="sm" variant="secondary" onClick={() => choose("declined")}>
          Decline
        </Button>
        <Button size="sm" onClick={() => choose("accepted")}>
          Accept
        </Button>
      </div>
    </div>
  )
}
