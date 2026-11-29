import Image from "next/image"
import Link from "next/link"
import { CalendarDays, Heart, Mail, MessageSquareText, Plus, UserX } from "lucide-react"

import { UserAvatar } from "@/components/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { albumPhotos, currentUser, experience, friends } from "@/lib/data"

export function AboutFacts({ withBio = true }: { withBio?: boolean }) {
  const facts = [
    { icon: CalendarDays, label: "Born", value: currentUser.born },
    { icon: Heart, label: "Status", value: currentUser.status },
    { icon: Mail, label: "Email", value: currentUser.email },
  ]
  return (
    <div className="space-y-3 text-sm">
      {withBio ? <p className="text-muted-foreground">{currentUser.overview.split(".").slice(0, 2).join(".")}.</p> : null}
      <ul className="space-y-2">
        {facts.map(({ icon: Icon, label, value }) => (
          <li key={label} className="flex items-center gap-2">
            <Icon className="size-4 text-muted-foreground" />
            <span className="text-muted-foreground">{label}:</span>
            <span className="font-medium">{value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function ProfileAside() {
  return (
    <aside className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>About</CardTitle>
        </CardHeader>
        <CardContent>
          <AboutFacts />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Experience</CardTitle>
          <CardAction>
            <Button variant="ghost" size="icon-sm" aria-label="Add experience">
              <Plus />
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="space-y-4">
          {experience.map((job) => (
            <div key={job.company} className="flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary">
                <Image src={job.logo} alt="" width={22} height={22} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{job.company}</p>
                <p className="text-xs text-muted-foreground">{job.period}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Photos</CardTitle>
          <CardAction>
            <Button variant="link" size="sm" className="h-auto p-0" asChild>
              <Link href="/albums">See all photos</Link>
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-2">
          {albumPhotos.map((src) => (
            <Link key={src} href="/albums">
              <Image src={src} alt="" width={300} height={300} className="aspect-square w-full rounded-lg object-cover" />
            </Link>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Friends <Badge variant="secondary">{currentUser.friends}</Badge>
          </CardTitle>
          <CardAction>
            <Button variant="link" size="sm" className="h-auto p-0" asChild>
              <Link href="/profile/connections">See all friends</Link>
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3">
          {friends.map(({ user, mutual }) => (
            <div key={user.id} className="rounded-lg bg-secondary/60 p-3 text-center">
              <UserAvatar name={user.name} src={user.avatar} className="size-12" />
              <p className="mt-2 truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{mutual}</p>
              <div className="mt-2 flex justify-center gap-1">
                <Button variant="ghost" size="icon-sm" aria-label={`Message ${user.name}`} asChild>
                  <Link href="/messaging">
                    <MessageSquareText />
                  </Link>
                </Button>
                <Button variant="ghost" size="icon-sm" aria-label={`Remove ${user.name}`} className="text-destructive">
                  <UserX />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </aside>
  )
}
