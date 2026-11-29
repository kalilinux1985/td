"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useOptimistic, useRef, useState, useTransition } from "react"
import { Check, ArrowLeft, Paperclip, Search, Send, Smile, SquarePen } from "lucide-react"
import { toast } from "sonner"

import { AvatarStack, UserAvatar } from "@/components/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { markConversationRead, sendMessage, startConversation } from "@/lib/actions/messaging"
import type { ChatMessage, Conversation } from "@/lib/data"
import { cn } from "@/lib/utils"

function ConversationAvatar({ c, className }: { c: Conversation; className?: string }) {
  return c.avatars.length > 1 ? (
    <AvatarStack srcs={c.avatars.slice(0, 2)} size="size-8" />
  ) : (
    <UserAvatar name={c.name} src={c.avatars[0]} className={className} />
  )
}

function NewMessageDialog() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [pending, startTransition] = useTransition()

  const submit = (formData: FormData) => {
    const username = String(formData.get("username") ?? "")
    const body = String(formData.get("body") ?? "")
    startTransition(async () => {
      const result = await startConversation(username, body)
      if (result.error || !result.id) {
        toast.error(result.error ?? "Couldn't start the chat.")
        return
      }
      setOpen(false)
      router.push(`/messaging?chat=${result.id}`)
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="New message">
          <SquarePen />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form action={submit}>
          <DialogHeader>
            <DialogTitle>New message</DialogTitle>
          </DialogHeader>
          <div className="my-4 space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="to">To (username)</Label>
              <Input id="to" name="username" placeholder="e.g. samlanson" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="first-message">Message</Label>
              <Textarea id="first-message" name="body" rows={4} placeholder="Type a message" required />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={pending}>
              <Send /> Send
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

type MessengerProps = {
  threads: Conversation[]
  activeId?: string
  messages: ChatMessage[]
}

export function Messenger({ threads, activeId, messages }: MessengerProps) {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [draft, setDraft] = useState("")
  const [showThread, setShowThread] = useState(Boolean(activeId))
  const [optimistic, addOptimistic] = useOptimistic(messages, (list, message: ChatMessage) => [...list, message])
  const [, startTransition] = useTransition()
  const bottomRef = useRef<HTMLDivElement>(null)

  const active = threads.find((c) => c.id === activeId)
  const visible = threads.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()))

  // Mark the open chat as read when it opens.
  const activeKey = active?.id
  useEffect(() => {
    if (activeKey) void markConversationRead(activeKey)
  }, [activeKey])

  // Pick up messages from the other person. Realtime isn't wired up yet, so this polls.
  useEffect(() => {
    const timer = window.setInterval(() => router.refresh(), 15000)
    return () => window.clearInterval(timer)
  }, [router])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" })
  }, [activeId, optimistic.length])

  const send = (e: React.FormEvent) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text || !active) return
    setDraft("")
    startTransition(async () => {
      addOptimistic({ id: crypto.randomUUID(), fromMe: true, text, time: "Sending..." })
      const result = await sendMessage(active.id, text)
      if (result.error) {
        toast.error(result.error)
        setDraft(text)
      }
    })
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
              <Link
                href={`/messaging?chat=${c.id}`}
                onClick={() => setShowThread(true)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left hover:bg-accent",
                  c.id === activeId && "bg-accent"
                )}
              >
                <ConversationAvatar c={c} />
                <div className="min-w-0 flex-1">
                  <p className={cn("truncate text-sm", c.unread ? "font-semibold" : "font-medium")}>{c.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{c.preview}</p>
                </div>
                {c.unread ? <span className="size-2 shrink-0 rounded-full bg-primary" aria-label="Unread" /> : null}
              </Link>
            </li>
          ))}
          {visible.length === 0 ? (
            <li className="p-4 text-center text-sm text-muted-foreground">
              {threads.length ? "No chats found." : "No chats yet. Start one with the pencil button."}
            </li>
          ) : null}
        </ul>
      </div>

      {/* Active thread */}
      <div className={cn("flex min-h-0 flex-col", !showThread && "hidden md:flex")}>
        {active ? (
          <>
            <div className="flex items-center gap-3 border-b p-3">
              <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setShowThread(false)} aria-label="Back to chats">
                <ArrowLeft />
              </Button>
              <ConversationAvatar c={active} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{active.name}</p>
                <p className="text-xs text-muted-foreground">{active.status}</p>
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
              {optimistic.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground">No messages yet. Say hello.</p>
              ) : null}
              {optimistic.map((m) => (
                <div key={m.id} className={cn("flex items-end gap-2", m.fromMe && "flex-row-reverse")}>
                  {!m.fromMe ? <UserAvatar name={active.name} src={active.avatars[0]} className="size-7" /> : null}
                  <div className={cn("max-w-[75%]", m.fromMe && "text-right")}>
                    <p
                      className={cn(
                        "inline-block rounded-2xl px-3.5 py-2 text-left text-sm whitespace-pre-wrap",
                        m.fromMe ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm bg-secondary"
                      )}
                    >
                      {m.text}
                    </p>
                    {m.time ? (
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground data-[me=true]:justify-end" data-me={m.fromMe}>
                        {m.time}
                        {m.fromMe ? <Check className="size-3" /> : null}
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
                maxLength={2000}
                placeholder="Type a message"
                aria-label="Type a message"
                className="min-h-9 flex-1 resize-none"
              />
              <Button type="button" variant="ghost" size="icon" aria-label="Emoji" disabled>
                <Smile />
              </Button>
              <Button type="button" variant="ghost" size="icon" aria-label="Attach file" disabled>
                <Paperclip />
              </Button>
              <Button type="submit" size="icon" aria-label="Send" disabled={!draft.trim()}>
                <Send />
              </Button>
            </form>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center p-6 text-sm text-muted-foreground">
            Pick a chat, or start a new one.
          </div>
        )}
      </div>
    </Card>
  )
}
