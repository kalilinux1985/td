import type { Metadata } from "next"
import Image from "next/image"
import { Briefcase, CalendarDays, CirclePlus, Ellipsis, Heart, Mail, MapPin, Pencil, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { currentUser, interests } from "@/lib/data"

export const metadata: Metadata = { title: "About" }

function EditMenu({ label }: { label: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`Edit ${label}`}>
          <Ellipsis />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem>
          <Pencil /> Edit
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive">
          <Trash2 /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const facts = [
  { icon: CalendarDays, label: "Born", value: currentUser.born },
  { icon: Heart, label: "Status", value: currentUser.status },
  { icon: Briefcase, label: "Role", value: currentUser.role },
  { icon: MapPin, label: "Lives in", value: currentUser.location },
  { icon: MapPin, label: "Joined on", value: currentUser.joined },
  { icon: Mail, label: "Email", value: currentUser.email },
]

export default function ProfileAboutPage() {
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Profile Info</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border p-4">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-sm font-semibold">Overview</h3>
              <EditMenu label="overview" />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{currentUser.overview}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {facts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center justify-between gap-2 rounded-lg border p-3">
                <p className="flex items-center gap-2 text-sm">
                  <Icon className="size-4 text-muted-foreground" />
                  <span className="text-muted-foreground">{label}:</span>
                  <span className="font-medium">{value}</span>
                </p>
                <EditMenu label={label} />
              </div>
            ))}
            <Button variant="outline" className="h-auto justify-start border-dashed py-3">
              <CirclePlus /> Add a workplace
            </Button>
            <Button variant="outline" className="h-auto justify-start border-dashed py-3">
              <CirclePlus /> Add education
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Interests</CardTitle>
          <CardAction>
            <Button variant="link" size="sm" className="h-auto p-0">
              See all
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          {interests.map((interest) => (
            <div key={interest.name} className="flex items-center gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary">
                <Image src={interest.logo} alt="" width={44} height={44} className="size-full object-contain p-2" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{interest.name}</p>
                <p className="truncate text-xs text-muted-foreground">{interest.followers}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  )
}
