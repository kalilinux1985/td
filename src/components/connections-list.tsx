"use client"

import Link from "next/link"
import { useState } from "react"
import { Loader2 } from "lucide-react"

import { AvatarStack, UserAvatar } from "@/components/user-avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { connections as initial } from "@/lib/data"

export function ConnectionsList() {
  const [items, setItems] = useState(initial)
  const [loading, setLoading] = useState(false)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Connections</CardTitle>
      </CardHeader>
      <CardContent className="divide-y">
        {items.map(({ user, shared, sharedText }) => (
          <div key={user.id} className="flex flex-col gap-3 py-4 first:pt-0 sm:flex-row sm:items-center">
            <UserAvatar name={user.name} src={user.avatar} className="size-14" />
            <div className="min-w-0 flex-1">
              <Link href="/profile" className="font-semibold hover:text-primary">
                {user.name}
              </Link>
              <p className="text-sm text-muted-foreground">{user.title}</p>
              <div className="mt-2 flex items-center gap-2">
                {shared.length ? <AvatarStack srcs={shared} /> : null}
                <p className="text-xs text-muted-foreground">{sharedText}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setItems((list) => list.filter((c) => c.user.id !== user.id))}
              >
                Remove
              </Button>
              <Button size="sm" asChild>
                <Link href="/messaging">Message</Link>
              </Button>
            </div>
          </div>
        ))}
        {items.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">No connections left.</p> : null}
        <div className="pt-4">
          <Button
            variant="secondary"
            className="w-full"
            disabled={loading}
            onClick={() => {
              setLoading(true)
              setTimeout(() => setLoading(false), 800)
            }}
          >
            {loading ? <Loader2 className="animate-spin" /> : null}
            {loading ? "Loading..." : "Load more connections"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
