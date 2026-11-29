"use client"

import { useState } from "react"
import { Cake } from "lucide-react"

import { UserAvatar } from "@/components/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { notifications as initial } from "@/lib/data"
import { cn } from "@/lib/utils"

export function NotificationsMenu({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState(initial)
  const unread = items.filter((n) => n.unread).length
  const dismiss = (id: string) => setItems((list) => list.filter((n) => n.id !== id))

  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent align="end" className="w-[22rem] p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold">Notifications</h2>
            {unread > 0 ? <Badge className="bg-brand-rose text-white">{unread} new</Badge> : null}
          </div>
          <Button variant="link" size="sm" className="h-auto p-0" onClick={() => setItems([])}>
            Clear all
          </Button>
        </div>
        <ul className="max-h-96 overflow-y-auto p-2">
          {items.length === 0 ? (
            <li className="px-3 py-8 text-center text-sm text-muted-foreground">You&apos;re all caught up.</li>
          ) : null}
          {items.map((n) => (
            <li key={n.id} className={cn("flex gap-3 rounded-lg p-3", n.unread && "bg-accent/40")}>
              <UserAvatar name={n.user?.name ?? n.initials ?? "?"} src={n.user?.avatar} />
              <div className="min-w-0 flex-1 text-sm">
                <p>
                  {n.user ? <span className="font-semibold">{n.user.name} </span> : null}
                  {n.text}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">{n.time}</p>
                {n.kind === "friend-request" ? (
                  <div className="mt-2 flex gap-2">
                    <Button size="sm" onClick={() => dismiss(n.id)}>
                      Accept
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => dismiss(n.id)}>
                      Delete
                    </Button>
                  </div>
                ) : null}
                {n.kind === "birthday" ? (
                  <Button size="sm" variant="outline" className="mt-2" onClick={() => dismiss(n.id)}>
                    <Cake /> Say happy birthday
                  </Button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
        <div className="border-t p-2">
          <Button variant="secondary" size="sm" className="w-full">
            See all incoming activity
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
