import Image from "next/image"
import Link from "next/link"
import {
  BadgeCheck,
  Bookmark,
  Briefcase,
  CalendarPlus,
  Ellipsis,
  FileText,
  Lock,
  MapPin,
  Pencil,
  Settings,
} from "lucide-react"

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
import { currentUser } from "@/lib/data"

export function ProfileHeader() {
  return (
    <Card className="gap-0 py-0">
      <div className="relative h-40 sm:h-52">
        <Image src={currentUser.cover} alt="" fill priority sizes="100vw" className="object-cover" />
      </div>
      <div className="px-5 pb-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="-mt-12 shrink-0">
            <UserAvatar
              name={currentUser.name}
              src={currentUser.avatar}
              className="size-28 ring-4 ring-card"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="flex items-center gap-1.5 text-2xl font-semibold">
              {currentUser.name}
              <BadgeCheck className="size-5 text-emerald-400" aria-label="Verified" />
            </h1>
            <p className="text-sm text-muted-foreground">{currentUser.connections} connections</p>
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
                <DropdownMenuItem>
                  <Bookmark /> Share profile in a message
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <FileText /> Save your profile to PDF
                </DropdownMenuItem>
                <DropdownMenuItem>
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
          <li className="flex items-center gap-1.5">
            <Briefcase className="size-4" /> {currentUser.role}
          </li>
          <li className="flex items-center gap-1.5">
            <MapPin className="size-4" /> {currentUser.location}
          </li>
          <li className="flex items-center gap-1.5">
            <CalendarPlus className="size-4" /> Joined on {currentUser.joined}
          </li>
        </ul>
      </div>
      <div className="border-t">
        <ProfileTabs />
      </div>
    </Card>
  )
}
