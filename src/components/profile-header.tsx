import Image from "next/image"
import Link from "next/link"
import { BadgeCheck, Bookmark, Briefcase, Ellipsis, FileText, Lock, MapPin, Pencil, Settings } from "lucide-react"

import { ProfileMedia } from "@/components/profile-media"
import { ProfileTabs } from "@/components/profile-tabs"
import { UserAvatar } from "@/components/user-avatar"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { getCurrentProfile } from "@/lib/social"
import { publicObjectUrl } from "@/lib/storage"

const DEFAULT_COVER = "/images/bg/05.jpg"

export async function ProfileHeader() {
  const me = await getCurrentProfile()
  if (!me) return null
  const cover = me.coverPath ? publicObjectUrl("covers", me.coverPath) : DEFAULT_COVER

  return (
    <Card className="gap-0 py-0">
      <div className="relative h-40 sm:h-52">
        {/* Cover photos come from Supabase Storage; unoptimized keeps the signed or public URL as-is. */}
        <Image src={cover} alt="" fill priority sizes="100vw" unoptimized={!me.coverPath} className="object-cover" />
        <ProfileMedia kind="cover" />
      </div>
      <div className="px-5 pb-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="relative -mt-12 shrink-0">
            <UserAvatar name={me.name} src={me.avatar} className="size-28 ring-4 ring-card" />
            <ProfileMedia kind="avatar" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="flex items-center gap-1.5 text-2xl font-semibold">
              {me.name}
              <BadgeCheck className="size-5 text-emerald-400" aria-label="Verified" />
            </h1>
            <p className="text-sm text-muted-foreground">@{me.username}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" asChild>
              <Link href="/settings">
                <Pencil /> Edit profile
              </Link>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon" aria-label="More profile actions">
                  <Ellipsis />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem disabled>
                  <Bookmark /> Share profile in a message
                </DropdownMenuItem>
                <DropdownMenuItem disabled>
                  <FileText /> Save your profile to PDF
                </DropdownMenuItem>
                <DropdownMenuItem disabled>
                  <Lock /> Lock profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/settings">
                    <Settings /> Profile settings
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
          {me.title ? (
            <li className="flex items-center gap-1.5">
              <Briefcase className="size-4" /> {me.title}
            </li>
          ) : null}
          {me.location ? (
            <li className="flex items-center gap-1.5">
              <MapPin className="size-4" /> {me.location}
            </li>
          ) : null}
        </ul>
      </div>
      <div className="border-t">
        <ProfileTabs />
      </div>
    </Card>
  )
}
