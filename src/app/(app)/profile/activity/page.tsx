import type { Metadata } from "next"
import { Globe, Lock } from "lucide-react"

import { UserAvatar } from "@/components/user-avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { activity } from "@/lib/data"

export const metadata: Metadata = { title: "Activity" }

export default function ProfileActivityPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Activity feed</CardTitle>
      </CardHeader>
      <CardContent>
        <ol className="relative space-y-6 border-l pl-6">
          {activity.map((item) => (
            <li key={item.id} className="relative">
              <span className="absolute top-0 -left-[2.6rem]">
                <UserAvatar name={item.user.name} src={item.initials ? undefined : item.user.avatar} className="size-9 ring-4 ring-card" />
              </span>
              <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
                <p className="text-sm">
                  <span className="font-semibold">{item.user.name}</span> {item.text}
                </p>
                <span className="shrink-0 text-xs text-muted-foreground">{item.time}</span>
              </div>
              {item.meta ? (
                <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                  {item.meta === "Public" ? <Globe className="size-3" /> : <Lock className="size-3" />} {item.meta}
                </p>
              ) : null}
              {item.quote ? (
                <p className="mt-2 rounded-lg bg-secondary px-3 py-2 text-sm text-muted-foreground">{item.quote}</p>
              ) : null}
            </li>
          ))}
        </ol>
        <Button variant="secondary" className="mt-6 w-full">
          Load more activity
        </Button>
      </CardContent>
    </Card>
  )
}
