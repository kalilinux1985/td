"use client"

import { useSearchParams } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import {
  Archive,
  ArrowLeft,
  Check,
  CheckCheck,
  EllipsisVertical,
  MicOff,
  Paperclip,
  Phone,
  Search,
  Send,
  Smile,
  SquarePen,
  Trash2,
  UserCheck,
  Video,
} from "lucide-react"

import { AvatarStack, UserAvatar } from "@/components/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { conversations as initial, type Conversation } from "@/lib/data"
import { cn } from "@/lib/utils"

function ConversationAvatar({ c, className }: { c: Conversation; className?: string }) {
  return c.avatars.length > 1 ? (
    <AvatarStack srcs={c.avatars.slice(0, 2)} size="size-8" />
  ) : (
    <UserAvatar name={c.name} src={c.avatars[0]} online={c.online} className={className} />
  )
}

function NewMessageDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="New message">
          <SquarePen />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New message</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="to">To</Label>
            <Input id="to" placeholder="Type a name or multiple names" />
          </div>
          <Textarea rows={4} placeholder="Type a message" aria-label="Message" />
        </div>
        <DialogFooter>
          <Button>
            <Send /> Send
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function Messenger({ initialId }: { initialId?: string }) {
  const [threads, setThreads] = useState(initial)
  const [activeId, setActiveId] = useState(
    initial.some((c) => c.id === initialId) ? initialId! : initial[0].id
  )
  const [showThread, setShowThread] = useState(Boolean(initialId))
  const [query, setQuery] = useState("")
  const [draft, setDraft] = useState("")
  const bottomRef = useRef<HTMLDivElement>(null)

  const active = threads.find((c) => c.id === activeId) ?? threads[0]
  const visible = threads.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()))

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" })
  }, [activeId, active.messages.length])

  const send = (e: React.FormEvent) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return
    const time = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    setThreads((list) =>
      list.map((c) =>
        c.id === active.id
          ? {
              ...c,
              preview: `You: ${text}`,
              time: "Just now",
              messages: [...c.messages, { id: crypto.randomUUID(), fromMe: true, text, time }],
            }
          : c
      )
    )
    setDraft("")
  }

  return (
    <Card className="grid h-[calc(100dvh-8.5rem)] min-h-[32rem] gap-0 overflow-hidden py-0 md:grid-cols-[20rem_1fr]">
      {/* Conversation list */}
      <div className={cn("flex min-h-0 flex-col border-r", showThread && "hidden md:flex")}>
        <div className="flex items-center justify-between gap-2 border-b p-4">
          <h1 className="flex items-center gap-2 font-semibold">
            Active chats <Badge variant="secondary">{threads.length}</Badge>
          </h1>
          <NewMessageDialog />
        </div>
        <div className="p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for chats"
              aria-label="Search for chats"
              className="pl-9"
            />
          </div>
        </div>
        <ul className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
          {visible.map((c) => (
            <li key={c.id}>
              <button
                onClick={() => {
                  setActiveId(c.id)
                  setShowThread(true)
                  setThreads((list) => list.map((t) => (t.id === c.id ? { ...t, unread: false } : t)))
                }}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left hover:bg-accent",
                  c.id === active.id && "bg-accent"
                )}
              >
                <ConversationAvatar c={c} />
                <div className="min-w-0 flex-1">
                  <p className={cn("truncate text-sm", c.unread ? "font-semibold" : "font-medium")}>{c.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{c.preview}</p>
                </div>
                {c.unread ? <span className="size-2 shrink-0 rounded-full bg-primary" aria-label="Unread" /> : null}
              </button>
            </li>
          ))}
          {visible.length === 0 ? <li className="p-4 text-center text-sm text-muted-foreground">No chats found.</li> : null}
        </ul>
      </div>

      {/* Active thread */}
      <div className={cn("flex min-h-0 flex-col", !showThread && "hidden md:flex")}>
        <div className="flex items-center gap-3 border-b p-3">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setShowThread(false)} aria-label="Back to chats">
            <ArrowLeft />
          </Button>
          <ConversationAvatar c={active} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{active.name}</p>
            <p className={cn("text-xs", active.online ? "text-emerald-400" : "text-muted-foreground")}>{active.status}</p>
          </div>
          <Button variant="secondary" size="icon" aria-label="Audio call">
            <Phone />
          </Button>
          <Button variant="secondary" size="icon" aria-label="Video call">
            <Video />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Chat options">
                <EllipsisVertical />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <Check /> Mark as read
              </DropdownMenuItem>
              <DropdownMenuItem>
                <MicOff /> Mute conversation
              </DropdownMenuItem>
              <DropdownMenuItem>
                <UserCheck /> View profile
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Archive /> Archive chat
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">
                <Trash2 /> Delete chat
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
          <p className="text-center text-xs text-muted-foreground">Jul 16, 2022, 06:15 am</p>
          {active.messages.map((m) => (
            <div key={m.id} className={cn("flex items-end gap-2", m.fromMe && "flex-row-reverse")}>
              {!m.fromMe ? <UserAvatar name={active.name} src={active.avatars[0]} className="size-7" /> : null}
              <div className={cn("max-w-[75%]", m.fromMe && "text-right")}>
                <p
                  className={cn(
                    "inline-block rounded-2xl px-3.5 py-2 text-left text-sm",
                    m.fromMe ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm bg-secondary"
                  )}
                >
                  {m.text}
                </p>
                {m.time ? (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground data-[me=true]:justify-end" data-me={m.fromMe}>
                    {m.time}
                    {m.fromMe ? m.read ? <CheckCheck className="size-3 text-primary" /> : <Check className="size-3" /> : null}
                  </p>
                ) : null}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={send} className="flex items-end gap-2 border-t p-3">
          <Textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) send(e)
            }}
            rows={1}
            placeholder="Type a message"
            aria-label="Type a message"
            className="min-h-9 flex-1 resize-none"
          />
          <Button type="button" variant="ghost" size="icon" aria-label="Emoji">
            <Smile />
          </Button>
          <Button type="button" variant="ghost" size="icon" aria-label="Attach file">
            <Paperclip />
          </Button>
          <Button type="submit" size="icon" aria-label="Send" disabled={!draft.trim()}>
            <Send />
          </Button>
        </form>
      </div>
    </Card>
  )
}

/** Opens the thread named in `?chat=`; remounts when it changes so drawer links switch threads. */
export function MessengerFromParams() {
  const chat = useSearchParams().get("chat") ?? undefined
  return <Messenger key={chat ?? "default"} initialId={chat} />
}
