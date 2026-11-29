"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { Badge } from "@/components/ui/badge"
import { currentUser } from "@/lib/data"
import { cn } from "@/lib/utils"

const tabs = [
  { href: "/profile", label: "Posts" },
  { href: "/profile/about", label: "About" },
  { href: "/profile/connections", label: "Connections", count: currentUser.friends },
  { href: "/profile/activity", label: "Activity" },
]

export function ProfileTabs() {
  const pathname = usePathname()
  return (
    <nav className="-mb-px flex gap-1 overflow-x-auto px-4" aria-label="Profile sections">
      {tabs.map((tab) => {
        const active = pathname === tab.href
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-2 border-b-2 border-transparent px-3 py-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
              active && "border-primary text-foreground"
            )}
          >
            {tab.label}
            {tab.count ? <Badge variant="secondary">{tab.count}</Badge> : null}
          </Link>
        )
      })}
    </nav>
  )
}
