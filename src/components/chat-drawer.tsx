"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { MessageSquareText, Search } from "lucide-react"

import { AvatarStack, UserAvatar } from "@/components/user-avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import type { Conversation } from "@/lib/data"

/** Floating "Messaging" button with a slide-over list of recent chats. */
export function ChatDrawer({ conversations }: { conversations: Conversation[] }) {
  const pathname = usePathname()
  const [query, setQuery] = useState("")
  // The messaging page already shows every chat, and the button would cover its send box.
  if (pathname === "/messaging") return null

  const visible = conversations
    .filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()))
    .slice(0, 20)

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button size="icon-lg" className="fixed right-5 bottom-5 z-30 size-12 rounded-full shadow-lg" aria-label="Open messaging">
          <MessageSquareText className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full gap-0 sm:max-w-sm">
        <SheetHeader className="border-b">
          <SheetTitle>Messaging</SheetTitle>
          <SheetDescription>Your recent conversations</SheetDescription>
        </SheetHeader>
        <div className="p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search..."
              aria-label="Search chats"
              className="pl-9"
            />
          </div>
        </div>
        <ul className="flex-1 overflow-y-auto px-2">
          {visible.map((c) => (
            <li key={c.id}>
              <Link href={`/messaging?chat=${c.id}`} className="flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-accent">
                {c.avatars.length > 1 ? (
                  <AvatarStack srcs={c.avatars.slice(0, 2)} size="size-7" />
                ) : (
                  <UserAvatar name={c.name} src={c.avatars[0]} />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{c.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{c.preview}</p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">{c.time}</span>
              </Link>
            </li>
          ))}
          {visible.length === 0 ? <li className="p-4 text-center text-sm text-muted-foreground">No chats yet.</li> : null}
        </ul>
        <div className="border-t p-4">
          <Button variant="secondary" className="w-full" asChild>
            <Link href="/messaging">See all in messaging</Link>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
