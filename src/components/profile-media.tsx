"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Camera, ImagePlus, Loader2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { setAvatar, setCover } from "@/lib/actions/media"
import { uploadImage } from "@/lib/upload"

/** Picks a new profile picture or cover and saves it. Each action uploads first, then stores the path. */
export function ProfileMedia({ kind }: { kind: "avatar" | "cover" }) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  const change = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    try {
      const path = await uploadImage(kind === "avatar" ? "avatars" : "covers", file)
      const result = kind === "avatar" ? await setAvatar(path) : await setCover(path)
      if (result.error) throw new Error(result.error)
      toast.success(kind === "avatar" ? "Profile picture updated" : "Cover photo updated")
      router.refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.")
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ""
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={kind === "avatar" ? "image/png,image/jpeg,image/webp,image/gif" : "image/png,image/jpeg,image/webp"}
        className="sr-only"
        aria-label={kind === "avatar" ? "Choose profile picture" : "Choose cover photo"}
        onChange={(e) => void change(e.target.files?.[0])}
      />
      {kind === "avatar" ? (
        <Button
          size="icon-sm"
          variant="secondary"
          className="absolute right-0 bottom-0 rounded-full"
          aria-label="Change profile picture"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
        >
          {busy ? <Loader2 className="animate-spin" /> : <Camera />}
        </Button>
      ) : (
        <Button
          size="sm"
          variant="secondary"
          className="absolute right-3 bottom-3"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
        >
          {busy ? <Loader2 className="animate-spin" /> : <ImagePlus />} Change cover
        </Button>
      )}
    </>
  )
}
