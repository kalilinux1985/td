"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { CalendarDays, Clapperboard, Image as ImageIcon, MapPin, Smile, Tag, Video, X } from "lucide-react"

import { UserAvatar } from "@/components/user-avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import type { User } from "@/lib/data"

const shortcuts = [
  { label: "Photo", icon: ImageIcon, className: "text-emerald-400" },
  { label: "Video", icon: Clapperboard, className: "text-sky-400" },
  { label: "Event", icon: CalendarDays, className: "text-rose-400" },
  { label: "Feeling / Activity", icon: Smile, className: "text-amber-400" },
]

export function PostComposer({ onPost, me }: { onPost: (text: string, image?: File) => void; me: User | null }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState("")
  const [image, setImage] = useState<File | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  // Object URL for the chosen image; revoked when it changes or the composer unmounts.
  const preview = useMemo(() => (image ? URL.createObjectURL(image) : null), [image])
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  const publish = () => {
    const value = text.trim()
    if (!value) return
    onPost(value, image ?? undefined)
    setText("")
    setImage(null)
    setOpen(false)
  }

  return (
    <>
      <Card className="py-4">
        <CardContent className="space-y-3">
          <div className="flex gap-3">
            <UserAvatar name={me?.name ?? "?"} src={me?.avatar} className="size-9" />
            <button
              onClick={() => setOpen(true)}
              className="flex-1 rounded-full bg-secondary px-4 text-left text-sm text-muted-foreground hover:bg-accent"
            >
              Share your thoughts...
            </button>
          </div>
          <div className="flex flex-wrap gap-1">
            {shortcuts.map(({ label, icon: Icon, className }) => (
              <Button key={label} variant="ghost" size="sm" onClick={() => setOpen(true)} className="text-muted-foreground">
                <Icon className={className} /> {label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create post</DialogTitle>
            <DialogDescription>Your post is saved to your account.</DialogDescription>
          </DialogHeader>
          <div className="flex gap-3">
            <UserAvatar name={me?.name ?? "?"} src={me?.avatar} className="size-9" />
            <Textarea
              autoFocus
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Share your thoughts..."
              aria-label="Post text"
              className="resize-none"
            />
          </div>
          {preview ? (
            <div className="relative overflow-hidden rounded-lg">
              {/* Local preview of a file the user just picked; not a remote image. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt="Selected image preview" className="max-h-64 w-full object-cover" />
              <Button
                variant="secondary"
                size="icon-sm"
                className="absolute top-2 right-2"
                aria-label="Remove image"
                onClick={() => setImage(null)}
              >
                <X />
              </Button>
            </div>
          ) : null}
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="sr-only"
            aria-label="Choose an image"
            onChange={(e) => setImage(e.target.files?.[0] ?? null)}
          />
          <div className="flex flex-wrap gap-1">
            <Button variant="secondary" size="icon-sm" aria-label="Add photo" onClick={() => fileRef.current?.click()}>
              <ImageIcon />
            </Button>
            {[Clapperboard, CalendarDays, Smile, MapPin, Tag].map((Icon, i) => (
              <Button key={i} variant="secondary" size="icon-sm" aria-label="Add attachment" disabled>
                <Icon />
              </Button>
            ))}
          </div>
          <DialogFooter className="items-center gap-2 sm:justify-between">
            <Select defaultValue="public">
              <SelectTrigger className="w-32" aria-label="Audience">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="public">Public</SelectItem>
                <SelectItem value="friends">Friends</SelectItem>
                <SelectItem value="me">Only me</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex gap-2">
              <Button variant="destructive" disabled>
                <Video /> Live video
              </Button>
              <Button onClick={publish} disabled={!text.trim()}>
                Post
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
